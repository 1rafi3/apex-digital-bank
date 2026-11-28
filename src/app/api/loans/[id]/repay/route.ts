export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse, logAudit } from "@/lib/server-auth";
import { comparePin } from "@/lib/auth";
import { generateReference } from "@/lib/utils";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getAuthenticatedUser(req);
    if (!session) return unauthorizedResponse();

    const body = await req.json();
    const { repaymentId, accountId, transactionPin } = body;

    if (!repaymentId || !accountId || !transactionPin) {
      return NextResponse.json(
        { success: false, error: "Repayment ID, debit account, and transaction PIN are required." },
        { status: 400 }
      );
    }

    const loan = await prisma.loanApplication.findUnique({
      where: { id: params.id },
      include: {
        repayments: true,
      },
    });

    if (!loan) {
      return NextResponse.json({ success: false, error: "Loan not found" }, { status: 404 });
    }

    if (session.role === "CUSTOMER" && loan.userId !== session.userId) {
      return forbiddenResponse("You cannot repay a loan you do not own");
    }

    const repayment = loan.repayments.find((r) => r.id === repaymentId);
    if (!repayment) {
      return NextResponse.json({ success: false, error: "Repayment installment not found." }, { status: 404 });
    }

    if (repayment.status === "PAID") {
      return NextResponse.json({ success: false, error: "This installment has already been paid." }, { status: 400 });
    }

    const account = await prisma.bankAccount.findUnique({
      where: { id: accountId },
    });

    if (!account) {
      return NextResponse.json({ success: false, error: "Debit account not found." }, { status: 404 });
    }

    if (session.role === "CUSTOMER" && account.userId !== session.userId) {
      return forbiddenResponse("You cannot debit an account you do not own.");
    }

    if (account.status !== "ACTIVE") {
      return NextResponse.json({ success: false, error: `Account is ${account.status}.` }, { status: 400 });
    }

    const isPinValid = await comparePin(transactionPin, account.transactionPin);
    if (!isPinValid) {
      return NextResponse.json({ success: false, error: "Invalid transaction PIN." }, { status: 401 });
    }

    const repaymentAmount = repayment.amount;
    if (account.balance - repaymentAmount < account.minBalance) {
      return NextResponse.json(
        {
          success: false,
          error: `Insufficient funds. Balance cannot drop below minimum balance ($${account.minBalance.toFixed(2)}).`,
        },
        { status: 400 }
      );
    }

    const reference = generateReference("TXN");

    // ATOMIC REPAYMENT PROCESSING
    const result = await prisma.$transaction(async (tx) => {
      // 1. Atomically claim pending repayment installment (prevents duplicate concurrent repayment)
      const claimedRepayment = await tx.loanRepayment.updateMany({
        where: { id: repayment.id, status: "PENDING" },
        data: {
          status: "PAID",
          paidDate: new Date(),
          transactionReference: reference,
        },
      });

      if (claimedRepayment.count === 0) {
        throw new Error("This installment has already been paid.");
      }

      // 2. Atomically verify balance above minBalance and deduct repayment
      const debitAcc = await tx.bankAccount.updateMany({
        where: {
          id: account.id,
          status: "ACTIVE",
          balance: { gte: repaymentAmount + account.minBalance },
        },
        data: { balance: { decrement: repaymentAmount } },
      });

      if (debitAcc.count === 0) {
        throw new Error("Insufficient funds or account inactive during loan repayment.");
      }

      const updatedAccount = await tx.bankAccount.findUniqueOrThrow({
        where: { id: account.id },
      });

      // 3. Record LOAN_REPAYMENT transaction
      await tx.transaction.create({
        data: {
          reference,
          type: "LOAN_REPAYMENT",
          amount: repaymentAmount,
          fee: 0,
          status: "COMPLETED",
          description: `Installment #${repayment.installmentNumber} payment for loan ${loan.reference}`,
          senderAccountId: account.id,
          senderBalanceAfter: updatedAccount.balance,
        },
      });

      // 4. Update loan remaining balance
      const newRemaining = Math.max(0, (loan.remainingBalance || 0) - repaymentAmount);

      // Check if any other pending repayments remain
      const remainingPending = await tx.loanRepayment.count({
        where: {
          loanId: loan.id,
          status: "PENDING",
          id: { not: repayment.id },
        },
      });

      const updatedLoan = await tx.loanApplication.update({
        where: { id: loan.id },
        data: {
          remainingBalance: newRemaining,
          status: remainingPending === 0 ? "COMPLETED" : "ACTIVE",
        },
        include: {
          account: true,
          user: true,
          repayments: { orderBy: { installmentNumber: "asc" } },
        },
      });

      // 5. Send notification
      await tx.notification.create({
        data: {
          userId: loan.userId,
          title: "Loan Installment Paid",
          message: `Installment #${repayment.installmentNumber} of $${repaymentAmount.toFixed(
            2
          )} was successfully paid. Remaining loan balance: $${newRemaining.toFixed(2)}.`,
          type: "LOAN_UPDATE",
        },
      });

      return updatedLoan;
    });

    await logAudit(
      session.userId,
      "LOAN_INSTALLMENT_REPAID",
      `Paid installment #${repayment.installmentNumber} of $${repaymentAmount.toFixed(2)} for loan ${loan.reference}`
    );

    return NextResponse.json({
      success: true,
      message: "Loan installment paid successfully.",
      loan: {
        ...result,
        createdAt: result.createdAt.toISOString(),
        updatedAt: result.updatedAt.toISOString(),
        repayments: result.repayments.map((r) => ({
          ...r,
          dueDate: r.dueDate.toISOString(),
          paidDate: r.paidDate?.toISOString() || null,
          createdAt: r.createdAt.toISOString(),
        })),
      },
    });
  } catch (error: any) {
    console.error("Loan repayment error:", error);
    return NextResponse.json({ success: false, error: error.message || "Repayment failed" }, { status: 500 });
  }
}
