export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse, logAudit } from "@/lib/server-auth";
import { generateReference } from "@/lib/utils";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getAuthenticatedUser(req);
    if (!session) return unauthorizedResponse();

    if (session.role !== "ADMIN" && session.role !== "STAFF") {
      return forbiddenResponse("Only staff or administrators can process loans.");
    }

    const body = await req.json();
    const { action, notes, approvedAmount, interestRate } = body;

    const loan = await prisma.loanApplication.findUnique({
      where: { id: params.id },
      include: {
        account: true,
        user: true,
      },
    });

    if (!loan) {
      return NextResponse.json({ success: false, error: "Loan not found" }, { status: 404 });
    }

    // Staff actions: FORWARD or UPDATE_NOTES
    if (session.role === "STAFF") {
      if (action === "APPROVE" || action === "REJECT") {
        return forbiddenResponse("Bank staff do not have authorization to approve or reject loans. Forward to Admin instead.");
      }

      const updated = await prisma.loanApplication.update({
        where: { id: params.id },
        data: {
          status: action === "FORWARD" ? "UNDER_REVIEW" : loan.status,
          internalNotes: notes
            ? `${loan.internalNotes ? loan.internalNotes + "\n" : ""}[Staff ${session.name}]: ${notes}`
            : loan.internalNotes,
          reviewedById: session.userId,
        },
        include: { account: true, user: true },
      });

      await logAudit(
        session.userId,
        action === "FORWARD" ? "LOAN_FORWARDED_TO_ADMIN" : "LOAN_NOTES_UPDATED",
        `Staff ${session.name} updated loan ${loan.reference}`
      );

      return NextResponse.json({
        success: true,
        message: action === "FORWARD" ? "Loan forwarded to Admin for approval." : "Notes saved.",
        loan: {
          ...updated,
          createdAt: updated.createdAt.toISOString(),
          updatedAt: updated.updatedAt.toISOString(),
        },
      });
    }

    // ADMIN Actions: APPROVE or REJECT
    if (session.role === "ADMIN") {
      if (action === "REJECT") {
        const updated = await prisma.loanApplication.update({
          where: { id: params.id },
          data: {
            status: "REJECTED",
            internalNotes: notes
              ? `${loan.internalNotes ? loan.internalNotes + "\n" : ""}[Admin ${session.name} REJECTED]: ${notes}`
              : loan.internalNotes,
            reviewedById: session.userId,
          },
          include: { account: true, user: true },
        });

        await prisma.notification.create({
          data: {
            userId: loan.userId,
            title: "Loan Application Declined",
            message: `Your loan application ${loan.reference} has been declined. ${notes ? `Reason: ${notes}` : ""}`,
            type: "LOAN_UPDATE",
          },
        });

        await logAudit(session.userId, "LOAN_REJECTED", `Admin rejected loan ${loan.reference}`);

        return NextResponse.json({
          success: true,
          message: "Loan has been rejected.",
          loan: {
            ...updated,
            createdAt: updated.createdAt.toISOString(),
            updatedAt: updated.updatedAt.toISOString(),
          },
        });
      }

      if (action === "APPROVE") {
        if (loan.status === "ACTIVE" || loan.status === "COMPLETED") {
          return NextResponse.json({ success: false, error: "Loan is already approved and active." }, { status: 400 });
        }

        const finalAmount = Number(approvedAmount) || loan.requestedAmount;
        const finalRate = Number(interestRate) || loan.interestRate;
        const months = loan.durationMonths;

        // Calculate Monthly Installment (EMI)
        const monthlyRate = finalRate / 12 / 100;
        let emi = 0;
        if (monthlyRate === 0) {
          emi = finalAmount / months;
        } else {
          emi =
            (finalAmount * monthlyRate * Math.pow(1 + monthlyRate, months)) /
            (Math.pow(1 + monthlyRate, months) - 1);
        }
        emi = Math.round(emi * 100) / 100;
        const totalRepay = Math.round(emi * months * 100) / 100;

        const disbursementRef = generateReference("TXN");

        // ATOMIC APPROVAL, DISBURSEMENT & SCHEDULE GENERATION
        const result = await prisma.$transaction(async (tx) => {
          // 1. Credit funds to customer's account
          const updatedAccount = await tx.bankAccount.update({
            where: { id: loan.accountId },
            data: { balance: { increment: finalAmount } },
          });

          // 2. Record disbursement transaction
          await tx.transaction.create({
            data: {
              reference: disbursementRef,
              type: "LOAN_DISBURSEMENT",
              amount: finalAmount,
              fee: 0,
              status: "COMPLETED",
              description: `Disbursement for Loan Ref: ${loan.reference} (${loan.loanType})`,
              receiverAccountId: loan.accountId,
              receiverBalanceAfter: updatedAccount.balance,
            },
          });

          // 3. Update loan application to ACTIVE
          const approvedLoan = await tx.loanApplication.update({
            where: { id: params.id },
            data: {
              status: "ACTIVE",
              approvedAmount: finalAmount,
              interestRate: finalRate,
              monthlyInstallment: emi,
              remainingBalance: totalRepay,
              reviewedById: session.userId,
              internalNotes: notes
                ? `${loan.internalNotes ? loan.internalNotes + "\n" : ""}[Admin ${session.name} APPROVED]: ${notes}`
                : loan.internalNotes,
            },
            include: { account: true, user: true },
          });

          // 4. Generate repayment installments
          const repaymentData = [];
          for (let i = 1; i <= months; i++) {
            const dueDate = new Date();
            dueDate.setDate(dueDate.getDate() + i * 30);
            repaymentData.push({
              loanId: approvedLoan.id,
              installmentNumber: i,
              amount: emi,
              dueDate,
              status: "PENDING",
            });
          }

          await tx.loanRepayment.createMany({
            data: repaymentData,
          });

          // 5. Notify Customer
          await tx.notification.create({
            data: {
              userId: loan.userId,
              title: "Loan Approved & Disbursed!",
              message: `Congratulations! Your loan ${loan.reference} for $${finalAmount.toFixed(
                2
              )} has been approved and credited to your account ${loan.account.accountNumber}.`,
              type: "LOAN_UPDATE",
            },
          });

          return approvedLoan;
        });

        await logAudit(
          session.userId,
          "LOAN_APPROVED_AND_DISBURSED",
          `Admin approved loan ${loan.reference} for $${finalAmount.toFixed(2)}. Disbursed via ${disbursementRef}`
        );

        return NextResponse.json({
          success: true,
          message: "Loan approved, schedule generated, and funds disbursed to customer account.",
          loan: {
            ...result,
            createdAt: result.createdAt.toISOString(),
            updatedAt: result.updatedAt.toISOString(),
          },
        });
      }
    }

    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    console.error("Review loan error:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to process loan review" }, { status: 500 });
  }
}
