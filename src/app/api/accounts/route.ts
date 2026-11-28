export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, logAudit } from "@/lib/server-auth";
import { generateAccountNumber } from "@/lib/utils";
import { hashPin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getAuthenticatedUser(req);
    if (!session) return unauthorizedResponse();

    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const search = searchParams.get("search");
    const type = searchParams.get("type");
    const status = searchParams.get("status");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const whereClause: any = {};

    // Customer can only view their own accounts
    if (session.role === "CUSTOMER") {
      whereClause.userId = session.userId;
    } else if (userId) {
      whereClause.userId = userId;
    }

    if (type && type !== "ALL") {
      whereClause.accountType = type;
    }

    if (status && status !== "ALL") {
      whereClause.status = status;
    }

    if (search) {
      whereClause.OR = [
        { accountNumber: { contains: search } },
        { user: { name: { contains: search } } },
        { user: { email: { contains: search } } },
      ];
    }

    const accounts = await prisma.bankAccount.findMany({
      where: whereClause,
      select: {
        id: true,
        accountNumber: true,
        userId: true,
        accountType: true,
        balance: true,
        currency: true,
        status: true,
        dailyTransferLimit: true,
        maxSingleTransaction: true,
        minBalance: true,
        createdAt: true,
        updatedAt: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            status: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      accounts: accounts.map((a) => ({
        ...a,
        createdAt: a.createdAt.toISOString(),
        updatedAt: a.updatedAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Accounts GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch accounts" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthenticatedUser(req);
    if (!session) return unauthorizedResponse();

    const body = await req.json();
    const {
      userId,
      accountType = "SAVINGS",
      initialDeposit = 0,
      transactionPin = "1234",
    } = body;

    // Customer can only create accounts for themselves; Admin/Staff can specify userId
    const targetUserId = session.role === "CUSTOMER" ? session.userId : userId || session.userId;

    // Security check: Customers cannot mint arbitrary opening balances directly
    const requestedDeposit = Number(initialDeposit) || 0;
    if (requestedDeposit < 0 || !Number.isFinite(requestedDeposit)) {
      return NextResponse.json({ success: false, error: "Initial deposit must be non-negative" }, { status: 400 });
    }
    const safeInitialDeposit = session.role === "CUSTOMER" ? 0 : requestedDeposit;

    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
    });

    if (!targetUser) {
      return NextResponse.json({ success: false, error: "Target user not found" }, { status: 404 });
    }

    if (transactionPin.length !== 4 || isNaN(Number(transactionPin))) {
      return NextResponse.json({ success: false, error: "PIN must be a 4-digit number" }, { status: 400 });
    }

    const hashedPin = await hashPin(transactionPin);
    const accountNumber = generateAccountNumber(
      accountType === "BUSINESS" ? "BUSINESS" : accountType === "CURRENT" ? "CURRENT" : "SAVINGS"
    );

    const limits =
      accountType === "BUSINESS"
        ? { daily: 25000.0, maxSingle: 15000.0, minBal: 250.0 }
        : accountType === "CURRENT"
        ? { daily: 8000.0, maxSingle: 4000.0, minBal: 50.0 }
        : { daily: 5000.0, maxSingle: 2500.0, minBal: 25.0 };

    const newAccount = await prisma.$transaction(async (tx) => {
      const acc = await tx.bankAccount.create({
        data: {
          accountNumber,
          userId: targetUserId,
          accountType,
          balance: safeInitialDeposit,
          currency: "USD",
          status: "ACTIVE",
          transactionPin: hashedPin,
          dailyTransferLimit: limits.daily,
          maxSingleTransaction: limits.maxSingle,
          minBalance: limits.minBal,
        },
        select: {
          id: true,
          accountNumber: true,
          userId: true,
          accountType: true,
          balance: true,
          currency: true,
          status: true,
          dailyTransferLimit: true,
          maxSingleTransaction: true,
          minBalance: true,
          createdAt: true,
          updatedAt: true,
          user: {
            select: { id: true, name: true, email: true },
          },
        },
      });

      if (safeInitialDeposit > 0) {
        await tx.transaction.create({
          data: {
            reference: `TXN-OPEN-${Date.now().toString().slice(-6)}`,
            type: "DEPOSIT",
            amount: safeInitialDeposit,
            fee: 0,
            status: "COMPLETED",
            description: `Initial opening deposit for ${accountType} account`,
            receiverAccountId: acc.id,
            receiverBalanceAfter: safeInitialDeposit,
          },
        });
      }

      await tx.notification.create({
        data: {
          userId: targetUserId,
          title: "New Account Opened",
          message: `Your new ${accountType} account (${accountNumber}) is active with an opening balance of $${safeInitialDeposit.toFixed(
            2
          )}.`,
          type: "SYSTEM",
        },
      });

      return acc;
    });

    await logAudit(
      session.userId,
      "ACCOUNT_CREATED",
      `Account ${accountNumber} created for user ${targetUser.email} by ${session.role}`
    );

    return NextResponse.json({
      success: true,
      message: "Account created successfully",
      account: {
        ...newAccount,
        createdAt: newAccount.createdAt.toISOString(),
        updatedAt: newAccount.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Account POST error:", error);
    return NextResponse.json({ success: false, error: "Failed to create account" }, { status: 500 });
  }
}
