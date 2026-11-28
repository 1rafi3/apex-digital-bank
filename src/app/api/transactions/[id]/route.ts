export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse } from "@/lib/server-auth";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getAuthenticatedUser(req);
    if (!session) return unauthorizedResponse();

    const transaction = await prisma.transaction.findFirst({
      where: {
        OR: [{ id: params.id }, { reference: params.id }],
      },
      include: {
        senderAccount: {
          select: {
            id: true,
            accountNumber: true,
            accountType: true,
            user: { select: { id: true, name: true, email: true } },
          },
        },
        receiverAccount: {
          select: {
            id: true,
            accountNumber: true,
            accountType: true,
            user: { select: { id: true, name: true, email: true } },
          },
        },
      },
    });

    if (!transaction) {
      return NextResponse.json({ success: false, error: "Transaction not found" }, { status: 404 });
    }

    // Role check for customer
    if (session.role === "CUSTOMER") {
      const isSender = transaction.senderAccount?.user?.id === session.userId;
      const isReceiver = transaction.receiverAccount?.user?.id === session.userId;
      if (!isSender && !isReceiver) {
        return forbiddenResponse("You cannot view this transaction record");
      }
    }

    return NextResponse.json({
      success: true,
      transaction: {
        ...transaction,
        createdAt: transaction.createdAt.toISOString(),
        updatedAt: transaction.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Transaction GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to retrieve transaction" }, { status: 500 });
  }
}
