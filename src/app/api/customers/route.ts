export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse, logAudit } from "@/lib/server-auth";
import { hashPassword, hashPin } from "@/lib/auth";
import { generateAccountNumber } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const session = await getAuthenticatedUser(req);
    if (!session) return unauthorizedResponse();

    if (session.role !== "ADMIN" && session.role !== "STAFF") {
      return forbiddenResponse("Customer directory is restricted to bank personnel");
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");
    const status = searchParams.get("status");
    const role = searchParams.get("role") || "CUSTOMER";

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const whereClause: any = {};

    if (role && role !== "ALL") {
      whereClause.role = role;
    }

    if (status && status !== "ALL") {
      whereClause.status = status;
    }

    if (search) {
      whereClause.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { phone: { contains: search } },
        { accounts: { some: { accountNumber: { contains: search } } } },
      ];
    }

    const [totalCount, customers] = await Promise.all([
      prisma.user.count({ where: whereClause }),
      prisma.user.findMany({
        where: whereClause,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          phone: true,
          address: true,
          twoFactorEnabled: true,
          createdAt: true,
          accounts: {
            select: {
              id: true,
              accountNumber: true,
              accountType: true,
              balance: true,
              status: true,
              currency: true,
            },
          },
          _count: {
            select: {
              loans: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return NextResponse.json({
      success: true,
      customers: customers.map((c) => ({
        ...c,
        role: c.role as any,
        status: c.status as any,
        createdAt: c.createdAt.toISOString(),
      })),
      totalCount,
    });
  } catch (error) {
    console.error("Customers GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch customers" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthenticatedUser(req);
    if (!session) return unauthorizedResponse();

    if (session.role !== "ADMIN" && session.role !== "STAFF") {
      return forbiddenResponse("Only staff or administrators can onboard customers");
    }

    const body = await req.json();
    const {
      name,
      email,
      password = "Password123!",
      phone,
      address,
      initialAccountType = "SAVINGS",
      initialDeposit = 500.0,
      transactionPin = "1234",
    } = body;

    if (!name || !email) {
      return NextResponse.json({ success: false, error: "Name and email are required" }, { status: 400 });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      return NextResponse.json({ success: false, error: "A user with this email already exists" }, { status: 409 });
    }

    const hashedPassword = await hashPassword(password);
    const hashedPin = await hashPin(transactionPin);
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
          balance: Number(initialDeposit) || 0,
          currency: "USD",
          status: "ACTIVE",
          transactionPin: hashedPin,
          dailyTransferLimit: initialAccountType === "BUSINESS" ? 25000.0 : 5000.0,
          maxSingleTransaction: initialAccountType === "BUSINESS" ? 15000.0 : 2500.0,
          minBalance: 25.0,
        },
      });

      if (Number(initialDeposit) > 0) {
        await tx.transaction.create({
          data: {
            reference: `TXN-STAFF-DEP-${Date.now().toString().slice(-6)}`,
            type: "DEPOSIT",
            amount: Number(initialDeposit),
            fee: 0,
            status: "COMPLETED",
            description: "Opening Branch Deposit by Staff",
            receiverAccountId: newAccount.id,
            receiverBalanceAfter: Number(initialDeposit),
          },
        });
      }

      await tx.notification.create({
        data: {
          userId: newUser.id,
          title: "Account Registered by Branch Staff",
          message: `Welcome! Your customer profile and ${initialAccountType} account (${accountNumber}) have been created.`,
          type: "SYSTEM",
        },
      });

      return { customer: newUser, account: newAccount };
    });

    await logAudit(
      session.userId,
      "CUSTOMER_REGISTERED_BY_STAFF",
      `Staff ${session.name} registered customer ${result.customer.email} with account ${result.account.accountNumber}`
    );

    return NextResponse.json({
      success: true,
      message: "Customer and initial account created successfully",
      customer: {
        id: result.customer.id,
        name: result.customer.name,
        email: result.customer.email,
        role: result.customer.role,
        status: result.customer.status,
        phone: result.customer.phone,
        address: result.customer.address,
        createdAt: result.customer.createdAt.toISOString(),
      },
      account: {
        id: result.account.id,
        accountNumber: result.account.accountNumber,
        userId: result.account.userId,
        accountType: result.account.accountType,
        balance: result.account.balance,
        currency: result.account.currency,
        status: result.account.status,
        dailyTransferLimit: result.account.dailyTransferLimit,
        maxSingleTransaction: result.account.maxSingleTransaction,
        minBalance: result.account.minBalance,
        createdAt: result.account.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Customers POST error:", error);
    return NextResponse.json({ success: false, error: "Failed to create customer" }, { status: 500 });
  }
}
