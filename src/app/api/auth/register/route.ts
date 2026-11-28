export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { hashPassword, hashPin, signToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import { generateAccountNumber } from "@/lib/utils";
import { logAudit } from "@/lib/server-auth";

export async function POST(req: NextRequest) {
  try {
    const {
      name,
      email,
      password,
      phone,
      address,
      initialAccountType = "SAVINGS",
      transactionPin = "1234",
    } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ success: false, error: "Name, email, and password are required" }, { status: 400 });
    }

    if (transactionPin.length !== 4 || isNaN(Number(transactionPin))) {
      return NextResponse.json({ success: false, error: "Transaction PIN must be a 4-digit number" }, { status: 400 });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      return NextResponse.json({ success: false, error: "An account with this email already exists" }, { status: 409 });
    }

    const hashedPassword = await hashPassword(password);
    const hashedPin = await hashPin(transactionPin);

    // Initial account creation with atomic transaction
    const initialDeposit = 1000.0; // Welcome promotional balance
    const accountNumber = generateAccountNumber(
      initialAccountType === "BUSINESS" ? "BUSINESS" : initialAccountType === "CURRENT" ? "CURRENT" : "SAVINGS"
    );

    const result = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          name,
          email: normalizedEmail,
          password: hashedPassword,
          role: "CUSTOMER",
          status: "ACTIVE",
          phone: phone || null,
          address: address || null,
          twoFactorEnabled: false,
          twoFactorPin: "1234",
        },
      });

      const newAccount = await tx.bankAccount.create({
        data: {
          accountNumber,
          userId: newUser.id,
          accountType: initialAccountType,
          balance: initialDeposit,
          currency: "USD",
          status: "ACTIVE",
          transactionPin: hashedPin,
          dailyTransferLimit: 5000.0,
          maxSingleTransaction: 2500.0,
          minBalance: 25.0,
        },
      });

      // Initial deposit transaction
      await tx.transaction.create({
        data: {
          reference: `TXN-WELCOME-${Date.now().toString().slice(-6)}`,
          type: "DEPOSIT",
          amount: initialDeposit,
          fee: 0.0,
          status: "COMPLETED",
          description: "New Account Welcome Promotional Credit",
          receiverAccountId: newAccount.id,
          receiverBalanceAfter: initialDeposit,
        },
      });

      // Welcome notification
      await tx.notification.create({
        data: {
          userId: newUser.id,
          title: "Welcome to Apex Digital Bank",
          message: `Your new ${initialAccountType} account (${accountNumber}) has been opened with a $1,000 welcome credit!`,
          type: "SYSTEM",
        },
      });

      return { user: newUser, account: newAccount };
    });

    const token = await signToken({
      userId: result.user.id,
      email: result.user.email,
      role: "CUSTOMER",
      name: result.user.name,
      is2FAVerified: true,
    });

    const response = NextResponse.json({
      success: true,
      message: "Customer account created successfully",
      user: {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        role: result.user.role,
        status: result.user.status,
        accounts: [result.account],
      },
    });

    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    await logAudit(result.user.id, "USER_REGISTERED", `New customer registered: ${result.user.email}`);

    return response;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ success: false, error: "Registration failed" }, { status: 500 });
  }
}
