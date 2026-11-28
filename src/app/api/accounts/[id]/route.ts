export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse, logAudit } from "@/lib/server-auth";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getAuthenticatedUser(req);
    if (!session) return unauthorizedResponse();

    const account = await prisma.bankAccount.findUnique({
      where: { id: params.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            phone: true,
            status: true,
          },
        },
      },
    });

    if (!account) {
      return NextResponse.json({ success: false, error: "Account not found" }, { status: 404 });
    }

    // Customer can only view their own account
    if (session.role === "CUSTOMER" && account.userId !== session.userId) {
      return forbiddenResponse();
    }

    return NextResponse.json({
      success: true,
      account: {
        ...account,
        createdAt: account.createdAt.toISOString(),
        updatedAt: account.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Account GET [id] error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch account" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getAuthenticatedUser(req);
    if (!session) return unauthorizedResponse();

    // Only Admin can modify account status (freeze/unfreeze) or set limits
    if (session.role !== "ADMIN") {
      return forbiddenResponse("Only administrators can update account status and limits");
    }

    const body = await req.json();
    const { action, status, dailyTransferLimit, maxSingleTransaction, minBalance } = body;

    const existingAccount = await prisma.bankAccount.findUnique({
      where: { id: params.id },
      include: { user: true },
    });

    if (!existingAccount) {
      return NextResponse.json({ success: false, error: "Account not found" }, { status: 404 });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateData: any = {};

    if (action === "STATUS" && status) {
      if (!["ACTIVE", "FROZEN", "CLOSED"].includes(status)) {
        return NextResponse.json({ success: false, error: "Invalid status" }, { status: 400 });
      }
      updateData.status = status;
    }

    if (action === "LIMITS") {
      if (dailyTransferLimit !== undefined) {
        const val = Number(dailyTransferLimit);
        if (!Number.isFinite(val) || val < 0) return NextResponse.json({ success: false, error: "Invalid daily limit" }, { status: 400 });
        updateData.dailyTransferLimit = val;
      }
      if (maxSingleTransaction !== undefined) {
        const val = Number(maxSingleTransaction);
        if (!Number.isFinite(val) || val < 0) return NextResponse.json({ success: false, error: "Invalid single txn limit" }, { status: 400 });
        updateData.maxSingleTransaction = val;
      }
      if (minBalance !== undefined) {
        const val = Number(minBalance);
        if (!Number.isFinite(val) || val < 0) return NextResponse.json({ success: false, error: "Invalid minimum balance" }, { status: 400 });
        updateData.minBalance = val;
      }
    }

    const updatedAccount = await prisma.bankAccount.update({
      where: { id: params.id },
      data: updateData,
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
        user: { select: { id: true, name: true, email: true } },
      },
    });

    // Notify customer
    await prisma.notification.create({
      data: {
        userId: existingAccount.userId,
        title: action === "STATUS" ? `Account ${status}` : "Account Limits Updated",
        message:
          action === "STATUS"
            ? `Your account (${existingAccount.accountNumber}) status was updated to ${status}.`
            : `Transaction limits for account ${existingAccount.accountNumber} were updated by bank administration.`,
        type: action === "STATUS" ? "SECURITY_ALERT" : "SYSTEM",
      },
    });

    await logAudit(
      session.userId,
      action === "STATUS" ? `ACCOUNT_${status}` : "ACCOUNT_LIMITS_UPDATED",
      `Account ${existingAccount.accountNumber} updated: ${JSON.stringify(updateData)}`
    );

    return NextResponse.json({
      success: true,
      account: {
        ...updatedAccount,
        createdAt: updatedAccount.createdAt.toISOString(),
        updatedAt: updatedAccount.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Account PATCH error:", error);
    return NextResponse.json({ success: false, error: "Failed to update account" }, { status: 500 });
  }
}
