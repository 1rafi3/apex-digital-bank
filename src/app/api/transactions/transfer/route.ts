export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, logAudit } from "@/lib/server-auth";
import { comparePin } from "@/lib/auth";
import { generateReference } from "@/lib/utils";
import { checkSuspiciousTransaction } from "@/lib/fraud-detector";

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthenticatedUser(req);
    if (!session) return unauthorizedResponse();

    const body = await req.json();
    const {
      senderAccountId,
      recipientAccountNumber,
      amount,
      description = "Fund Transfer",
      transactionPin,
    } = body;

    const transferAmount = Number(amount);

    // 1. Basic Input Validations
    if (!senderAccountId || !recipientAccountNumber || !transferAmount || !transactionPin) {
      return NextResponse.json(
        { success: false, error: "Sender account, recipient account number, amount, and transaction PIN are required." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(transferAmount) || transferAmount <= 0) {
      return NextResponse.json(
        { success: false, error: "Transfer amount must be greater than zero." },
        { status: 400 }
      );
    }

    // 2. Fetch Sender Account
    const senderAccount = await prisma.bankAccount.findUnique({
      where: { id: senderAccountId },
      include: { user: true },
    });

    if (!senderAccount) {
      return NextResponse.json({ success: false, error: "Sender account not found." }, { status: 404 });
    }

    // 3. Security: Account Ownership Verification
    if (session.role === "CUSTOMER" && senderAccount.userId !== session.userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: You do not own this bank account." },
        { status: 403 }
      );
    }

    // 4. Validate Sender Account Status
    if (senderAccount.status !== "ACTIVE") {
      return NextResponse.json(
        { success: false, error: `Sender account is ${senderAccount.status}. Cannot perform transactions.` },
        { status: 400 }
      );
    }

    // 5. Validate Transaction PIN
    const isPinValid = await comparePin(transactionPin, senderAccount.transactionPin);
    if (!isPinValid) {
      return NextResponse.json({ success: false, error: "Invalid transaction PIN." }, { status: 401 });
    }

    // 6. Fetch Recipient Account
    const recipientAccount = await prisma.bankAccount.findUnique({
      where: { accountNumber: recipientAccountNumber.trim() },
      include: { user: true },
    });

    if (!recipientAccount) {
      return NextResponse.json(
        { success: false, error: "Recipient bank account not found. Please verify the account number." },
        { status: 404 }
      );
    }

    if (recipientAccount.id === senderAccount.id) {
      return NextResponse.json(
        { success: false, error: "Cannot transfer money to the exact same account." },
        { status: 400 }
      );
    }

    if (recipientAccount.status !== "ACTIVE") {
      return NextResponse.json(
        { success: false, error: "Recipient account is currently inactive or frozen." },
        { status: 400 }
      );
    }

    // 7. Validate Single Transaction Limit
    if (transferAmount > senderAccount.maxSingleTransaction) {
      return NextResponse.json(
        {
          success: false,
          error: `Transfer amount ($${transferAmount.toFixed(
            2
          )}) exceeds maximum single transaction limit ($${senderAccount.maxSingleTransaction.toFixed(2)}).`,
        },
        { status: 400 }
      );
    }

    // 8. Validate Daily Transfer Limit
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const dailyTransfers = await prisma.transaction.aggregate({
      where: {
        senderAccountId: senderAccount.id,
        type: "TRANSFER",
        status: "COMPLETED",
        createdAt: { gte: twentyFourHoursAgo },
      },
      _sum: { amount: true },
    });

    const currentDailySum = dailyTransfers._sum.amount || 0;
    if (currentDailySum + transferAmount > senderAccount.dailyTransferLimit) {
      return NextResponse.json(
        {
          success: false,
          error: `Transfer exceeds daily transfer limit. You have used $${currentDailySum.toFixed(
            2
          )} of your $${senderAccount.dailyTransferLimit.toFixed(2)} daily limit.`,
        },
        { status: 400 }
      );
    }

    // 9. Standard flat transfer fee (waived if between own accounts)
    const isOwnAccounts = senderAccount.userId === recipientAccount.userId;
    const transferFee = isOwnAccounts ? 0.0 : 1.5;
    const totalDeduction = transferAmount + transferFee;

    // 10. Validate Balance & Minimum Balance requirement
    const remainingBalanceAfter = senderAccount.balance - totalDeduction;
    if (remainingBalanceAfter < senderAccount.minBalance) {
      return NextResponse.json(
        {
          success: false,
          error: `Insufficient funds. Transfer would bring balance ($${remainingBalanceAfter.toFixed(
            2
          )}) below minimum required balance ($${senderAccount.minBalance.toFixed(2)}).`,
        },
        { status: 400 }
      );
    }

    // 11. Duplicate Transfer Prevention (within last 10 seconds)
    const tenSecondsAgo = new Date(Date.now() - 10 * 1000);
    const duplicateTxn = await prisma.transaction.findFirst({
      where: {
        senderAccountId: senderAccount.id,
        receiverAccountId: recipientAccount.id,
        type: "TRANSFER",
        amount: transferAmount,
        status: "COMPLETED",
        createdAt: { gte: tenSecondsAgo },
      },
    });
    if (duplicateTxn) {
      return NextResponse.json(
        {
          success: false,
          error: `Duplicate transfer detected (Ref: ${duplicateTxn.reference}). Wait a few seconds before repeating an identical transfer.`,
        },
        { status: 409 }
      );
    }

    // 12. Run Suspicious Transaction Rules
    const fraudCheck = await checkSuspiciousTransaction(
      senderAccount.id,
      transferAmount,
      senderAccount.maxSingleTransaction,
      senderAccount.dailyTransferLimit
    );

    const reference = generateReference("TXN");

    // 13. ATOMIC DATABASE TRANSACTION (Prisma $transaction with atomic conditional debit)
    const newTransaction = await prisma.$transaction(async (tx) => {
      // Atomically verify active status + sufficient balance above minBalance and deduct
      const debitResult = await tx.bankAccount.updateMany({
        where: {
          id: senderAccount.id,
          status: "ACTIVE",
          balance: { gte: totalDeduction + senderAccount.minBalance },
        },
        data: { balance: { decrement: totalDeduction } },
      });

      if (debitResult.count === 0) {
        throw new Error("Insufficient funds or account inactive during atomic settlement.");
      }

      const updatedSender = await tx.bankAccount.findUniqueOrThrow({
        where: { id: senderAccount.id },
      });

      // Credit to Recipient
      const updatedRecipient = await tx.bankAccount.update({
        where: { id: recipientAccount.id },
        data: { balance: { increment: transferAmount } },
      });

      // Create Transaction Record
      const createdTxn = await tx.transaction.create({
        data: {
          reference,
          type: "TRANSFER",
          amount: transferAmount,
          fee: transferFee,
          status: "COMPLETED",
          description: description.trim(),
          senderAccountId: senderAccount.id,
          receiverAccountId: recipientAccount.id,
          senderBalanceAfter: updatedSender.balance,
          receiverBalanceAfter: updatedRecipient.balance,
          isSuspicious: fraudCheck.isSuspicious,
          suspiciousReason: fraudCheck.reasons.join(" | ") || null,
          flaggedBy: fraudCheck.isSuspicious ? "SYSTEM_RULE_ENGINE" : null,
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

      // Send Sender Notification
      await tx.notification.create({
        data: {
          userId: senderAccount.userId,
          title: "Transfer Sent",
          message: `Successfully transferred $${transferAmount.toFixed(2)} to ${
            recipientAccount.user.name
          } (${recipientAccount.accountNumber}). Reference: ${reference}`,
          type: "TRANSFER_SENT",
        },
      });

      // Send Recipient Notification
      await tx.notification.create({
        data: {
          userId: recipientAccount.userId,
          title: "Transfer Received",
          message: `You received $${transferAmount.toFixed(2)} from ${
            senderAccount.user.name
          } (${senderAccount.accountNumber}). Reference: ${reference}`,
          type: "TRANSFER_RECEIVED",
        },
      });

      return createdTxn;
    });

    await logAudit(
      session.userId,
      "FUND_TRANSFER_EXECUTED",
      `Transfer of $${transferAmount.toFixed(2)} from ${senderAccount.accountNumber} to ${
        recipientAccount.accountNumber
      }. Ref: ${reference}${fraudCheck.isSuspicious ? " [FLAGGED AS SUSPICIOUS]" : ""}`
    );

    return NextResponse.json({
      success: true,
      message: "Transfer completed successfully",
      transaction: {
        ...newTransaction,
        createdAt: newTransaction.createdAt.toISOString(),
        updatedAt: newTransaction.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Fund transfer error:", error);
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred during fund transfer. Please try again." },
      { status: 500 }
    );
  }
}
