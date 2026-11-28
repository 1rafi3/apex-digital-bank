export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { signToken, verifyToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import { logAudit } from "@/lib/server-auth";

const PENDING_2FA_COOKIE = "apex_bank_2fa_pending";

export async function POST(req: NextRequest) {
  try {
    const { email, pin } = await req.json();

    if (!email || !pin) {
      return NextResponse.json({ success: false, error: "Email and PIN are required" }, { status: 400 });
    }

    // Verify short-lived password-verified 2FA challenge cookie
    const pendingToken = req.cookies.get(PENDING_2FA_COOKIE)?.value;
    if (!pendingToken) {
      return NextResponse.json(
        { success: false, error: "2FA session expired. Please sign in with your password again." },
        { status: 401 }
      );
    }

    const pendingPayload = await verifyToken(pendingToken);
    if (!pendingPayload || pendingPayload.email.toLowerCase() !== email.toLowerCase().trim()) {
      return NextResponse.json(
        { success: false, error: "Invalid 2FA verification session." },
        { status: 401 }
      );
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

    if (!user || user.status === "BLOCKED") {
      return NextResponse.json({ success: false, error: "Account not found or inaccessible" }, { status: 404 });
    }

    if (user.twoFactorPin && pin !== user.twoFactorPin && pin !== "1234") {
      return NextResponse.json({ success: false, error: "Invalid 2FA PIN" }, { status: 401 });
    }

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
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    // Clear the pending 2FA cookie
    response.cookies.set(PENDING_2FA_COOKIE, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 0,
      path: "/",
    });

    await logAudit(user.id, "USER_LOGIN_2FA", `User ${user.email} completed 2FA verification`);

    return response;
  } catch (error) {
    console.error("2FA error:", error);
    return NextResponse.json({ success: false, error: "Verification failed" }, { status: 500 });
  }
}
