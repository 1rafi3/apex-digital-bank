export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse } from "@/lib/server-auth";
import { comparePin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getAuthenticatedUser(req);
    if (!session) return unauthorizedResponse();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const type = searchParams.get("type");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const whereClause: any = {};

    if (session.role === "CUSTOMER") {
      whereClause.account = { userId: session.userId };
    }

    if (status && status !== "ALL") {
      whereClause.status = status;
    }

    if (type && type !== "ALL") {
      whereClause.type = type;
    }

    const requests = await prisma.depositWithdrawalRequest.findMany({
      where: whereClause,
      include: {
        account: {
          select: {
            id: true,
            accountNumber: true,
            accountType: true,
            balance: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      requests: requests.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
        updatedAt: r.updatedAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Requests GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch requests" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthenticatedUser(req);
    if (!session) return unauthorizedResponse();

    const body = await req.json();
    const { accountId, type, amount, description, transactionPin } = body;

    const requestAmount = Number(amount);
    if (!accountId || !type || !requestAmount || requestAmount <= 0) {
      return NextResponse.json(
        { success: false, error: "Account, valid request type, and positive amount are required." },
        { status: 400 }
      );
    }

    if (!["DEPOSIT", "WITHDRAWAL"].includes(type)) {
      return NextResponse.json({ success: false, error: "Type must be DEPOSIT or WITHDRAWAL" }, { status: 400 });
    }

    const account = await prisma.bankAccount.findUnique({
      where: { id: accountId },
    });

    if (!account) {
      return NextResponse.json({ success: false, error: "Bank account not found" }, { status: 404 });
    }

    if (session.role === "CUSTOMER" && account.userId !== session.userId) {
      return forbiddenResponse("You cannot submit requests for an account you do not own");
    }

    if (account.status !== "ACTIVE") {
      return NextResponse.json({ success: false, error: `Account is ${account.status}.` }, { status: 400 });
    }

    // Withdrawal requires PIN validation and balance check upfront
    if (type === "WITHDRAWAL") {
      if (!transactionPin) {
        return NextResponse.json({ success: false, error: "Transaction PIN is required for withdrawal requests" }, { status: 400 });
      }

      const isPinValid = await comparePin(transactionPin, account.transactionPin);
      if (!isPinValid) {
        return NextResponse.json({ success: false, error: "Invalid transaction PIN" }, { status: 401 });
      }

      if (account.balance - requestAmount < account.minBalance) {
        return NextResponse.json(
          {
            success: false,
            error: `Insufficient funds. Balance cannot drop below minimum balance ($${account.minBalance.toFixed(2)}).`,
          },
          { status: 400 }
        );
      }
    }

    const newRequest = await prisma.depositWithdrawalRequest.create({
      data: {
        accountId: account.id,
        type,
        amount: requestAmount,
        description: description || `${type} request`,
        status: "PENDING",
      },
      include: {
        account: {
          select: {
            id: true,
            accountNumber: true,
            accountType: true,
            balance: true,
            user: { select: { id: true, name: true, email: true } },
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: `${type} request submitted for review.`,
      request: {
        ...newRequest,
        createdAt: newRequest.createdAt.toISOString(),
        updatedAt: newRequest.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Requests POST error:", error);
    return NextResponse.json({ success: false, error: "Failed to submit request" }, { status: 500 });
  }
}
