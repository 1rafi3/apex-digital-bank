export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse, logAudit } from "@/lib/server-auth";
import { generateReference } from "@/lib/utils";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getAuthenticatedUser(req);
    if (!session) return unauthorizedResponse();

    // Only Staff or Admin can review requests
    if (session.role !== "STAFF" && session.role !== "ADMIN") {
      return forbiddenResponse("Only bank staff or administrators can review requests.");
    }

    const { status, reviewerNotes } = await req.json();

    if (!["APPROVED", "REJECTED"].includes(status)) {
      return NextResponse.json({ success: false, error: "Status must be APPROVED or REJECTED" }, { status: 400 });
    }

    const request = await prisma.depositWithdrawalRequest.findUnique({
      where: { id: params.id },
      include: {
        account: {
          include: { user: true },
        },
      },
    });

    if (!request) {
      return NextResponse.json({ success: false, error: "Request not found" }, { status: 404 });
    }

    if (request.status !== "PENDING") {
      return NextResponse.json(
        { success: false, error: `Request has already been ${request.status.toLowerCase()}` },
        { status: 400 }
      );
    }

    // Security check: Staff or Admin cannot approve their own deposit/withdrawal requests
    if (request.account.userId === session.userId) {
      return forbiddenResponse("You cannot review or approve your own financial requests.");
    }

    if (status === "REJECTED") {
      const updated = await prisma.depositWithdrawalRequest.update({
        where: { id: params.id },
        data: {
          status: "REJECTED",
          reviewedById: session.userId,
          reviewerNotes: reviewerNotes || "Request rejected by bank officer.",
        },
        include: { account: { include: { user: true } } },
      });

      await prisma.notification.create({
        data: {
          userId: request.account.userId,
          title: `${request.type} Request Rejected`,
          message: `Your request for $${request.amount.toFixed(2)} on account ${request.account.accountNumber} was rejected. Note: ${reviewerNotes || "Contact branch for details."}`,
          type: request.type === "WITHDRAWAL" ? "WITHDRAWAL_REJECTED" : "SYSTEM",
        },
      });

      await logAudit(
        session.userId,
        `REQUEST_${request.type}_REJECTED`,
        `Rejected ${request.type} request #${request.id} of $${request.amount.toFixed(2)}`
      );

      return NextResponse.json({
        success: true,
        message: "Request rejected.",
        request: {
          ...updated,
          createdAt: updated.createdAt.toISOString(),
          updatedAt: updated.updatedAt.toISOString(),
        },
      });
    }

    // Status is APPROVED: Perform ATOMIC updates
    const reference = generateReference("TXN");

    const result = await prisma.$transaction(async (tx) => {
      // Re-fetch account inside transaction for latest balance
      const currentAcc = await tx.bankAccount.findUnique({
        where: { id: request.accountId },
      });

      if (!currentAcc || currentAcc.status !== "ACTIVE") {
        throw new Error("Target account is inactive or not found.");
      }

      let newBalance = currentAcc.balance;

      if (request.type === "DEPOSIT") {
        newBalance = currentAcc.balance + request.amount;
        await tx.bankAccount.update({
          where: { id: currentAcc.id },
          data: { balance: newBalance },
        });

        await tx.transaction.create({
          data: {
            reference,
            type: "DEPOSIT",
            amount: request.amount,
            fee: 0,
            status: "COMPLETED",
            description: request.description || "Cash / Check Deposit approved by Bank Staff",
            receiverAccountId: currentAcc.id,
            receiverBalanceAfter: newBalance,
          },
        });

        await tx.notification.create({
          data: {
            userId: currentAcc.userId,
            title: "Deposit Approved",
            message: `Your deposit of $${request.amount.toFixed(2)} has been approved and credited to ${currentAcc.accountNumber}. Ref: ${reference}`,
            type: "DEPOSIT_APPROVED",
          },
        });
      } else if (request.type === "WITHDRAWAL") {
        if (currentAcc.balance - request.amount < currentAcc.minBalance) {
          throw new Error("Insufficient funds to fulfill withdrawal at this time.");
        }

        newBalance = currentAcc.balance - request.amount;
        await tx.bankAccount.update({
          where: { id: currentAcc.id },
          data: { balance: newBalance },
        });

        await tx.transaction.create({
          data: {
            reference,
            type: "WITHDRAWAL",
            amount: request.amount,
            fee: 0,
            status: "COMPLETED",
            description: request.description || "Counter Cash Withdrawal approved by Bank Staff",
            senderAccountId: currentAcc.id,
            senderBalanceAfter: newBalance,
          },
        });

        await tx.notification.create({
          data: {
            userId: currentAcc.userId,
            title: "Withdrawal Approved",
            message: `Your withdrawal of $${request.amount.toFixed(2)} from ${currentAcc.accountNumber} has been approved. Ref: ${reference}`,
            type: "WITHDRAWAL_APPROVED",
          },
        });
      }

      const updatedReq = await tx.depositWithdrawalRequest.update({
        where: { id: params.id },
        data: {
          status: "APPROVED",
          reviewedById: session.userId,
          reviewerNotes: reviewerNotes || "Approved and disbursed into account.",
        },
        include: {
          account: {
            include: { user: true },
          },
        },
      });

      return updatedReq;
    });

    await logAudit(
      session.userId,
      `REQUEST_${request.type}_APPROVED`,
      `Approved ${request.type} of $${request.amount.toFixed(2)} for ${request.account.accountNumber}. Ref: ${reference}`
    );

    return NextResponse.json({
      success: true,
      message: `Request approved and account balance updated successfully.`,
      request: {
        ...result,
        createdAt: result.createdAt.toISOString(),
        updatedAt: result.updatedAt.toISOString(),
      },
    });
  } catch (error: any) {
    console.error("Review request error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process request review" },
      { status: 500 }
    );
  }
}
