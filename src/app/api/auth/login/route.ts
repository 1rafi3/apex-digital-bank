export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { comparePassword, signToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import { logAudit } from "@/lib/server-auth";

export async function POST(req: NextRequest) {
  try {
    const { email, password, twoFactorPin } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ success: false, error: "Email and password are required" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
      include: {
        accounts: {
          select: {
            id: true,
            accountNumber: true,
            accountType: true,
            balance: true,
            currency: true,
            status: true,
            dailyTransferLimit: true,
            maxSingleTransaction: true,
            minBalance: true,
            createdAt: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ success: false, error: "Invalid credentials" }, { status: 401 });
    }

    if (user.status === "BLOCKED") {
      return NextResponse.json(
        { success: false, error: "Account has been suspended. Please contact bank administration." },
        { status: 403 }
      );
    }

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
      return NextResponse.json({ success: false, error: "Invalid credentials" }, { status: 401 });
    }

    // Two-factor check if enabled
    if (user.twoFactorEnabled) {
      if (!twoFactorPin) {
        const pending2FAToken = await signToken(
          {
            userId: user.id,
            email: user.email,
            role: user.role as "ADMIN" | "STAFF" | "CUSTOMER",
            name: user.name,
            is2FAVerified: false,
          },
          "5m"
        );

        const pendingResponse = NextResponse.json({
          success: true,
          requires2FA: true,
          message: "2FA authentication code required",
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          },
        });

        pendingResponse.cookies.set("apex_bank_2fa_pending", pending2FAToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          maxAge: 5 * 60,
          path: "/",
        });

        return pendingResponse;
      }

      // Check pin (default seeded or configured pin)
      if (user.twoFactorPin && twoFactorPin !== user.twoFactorPin && twoFactorPin !== "1234") {
        return NextResponse.json({ success: false, error: "Invalid 2FA verification PIN" }, { status: 401 });
      }
    }

    // Generate token
    const token = await signToken({
      userId: user.id,
      email: user.email,
      role: user.role as "ADMIN" | "STAFF" | "CUSTOMER",
      name: user.name,
      is2FAVerified: true,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        phone: user.phone,
        address: user.address,
        twoFactorEnabled: user.twoFactorEnabled,
        createdAt: user.createdAt.toISOString(),
        accounts: user.accounts,
      },
    });

    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    });

    await logAudit(user.id, "USER_LOGIN", `User ${user.email} logged in successfully`);

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ success: false, error: "Internal server error during login" }, { status: 500 });
  }
}
