export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse, logAudit } from "@/lib/server-auth";
import { generateReference } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const session = await getAuthenticatedUser(req);
    if (!session) return unauthorizedResponse();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const userId = searchParams.get("userId");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const whereClause: any = {};

    if (session.role === "CUSTOMER") {
      whereClause.userId = session.userId;
    } else if (userId) {
      whereClause.userId = userId;
    }

    if (status && status !== "ALL") {
      whereClause.status = status;
    }

    const loans = await prisma.loanApplication.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        account: {
          select: {
            id: true,
            accountNumber: true,
            accountType: true,
            balance: true,
          },
        },
        repayments: {
          orderBy: { installmentNumber: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      loans: loans.map((l) => ({
        ...l,
        createdAt: l.createdAt.toISOString(),
        updatedAt: l.updatedAt.toISOString(),
        repayments: l.repayments.map((r) => ({
          ...r,
          dueDate: r.dueDate.toISOString(),
          paidDate: r.paidDate?.toISOString() || null,
          createdAt: r.createdAt.toISOString(),
        })),
      })),
    });
  } catch (error) {
    console.error("Loans GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch loans" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAuthenticatedUser(req);
    if (!session) return unauthorizedResponse();

    const body = await req.json();
    const {
      accountId,
      loanType = "PERSONAL",
      requestedAmount,
      durationMonths = 12,
      monthlyIncome,
      employmentStatus,
      purpose,
    } = body;

    const amount = Number(requestedAmount);
    const months = Number(durationMonths);
    const income = Number(monthlyIncome);

    if (!accountId || !amount || amount <= 0 || !months || months <= 0 || !income || !employmentStatus || !purpose) {
      return NextResponse.json(
        { success: false, error: "All loan application fields are required with valid numeric amounts." },
        { status: 400 }
      );
    }

    if (months < 3 || months > 120) {
      return NextResponse.json(
        { success: false, error: "Loan duration must be between 3 and 120 months." },
        { status: 400 }
      );
    }

    const account = await prisma.bankAccount.findUnique({
      where: { id: accountId },
    });

    if (!account) {
      return NextResponse.json({ success: false, error: "Selected disbursement account not found." }, { status: 404 });
    }

    if (session.role === "CUSTOMER" && account.userId !== session.userId) {
      return forbiddenResponse("You cannot link an account that does not belong to you.");
    }

    if (account.status !== "ACTIVE") {
      return NextResponse.json({ success: false, error: "Selected account is not active." }, { status: 400 });
    }

    const reference = generateReference("LOAN");

    // Standard interest rates per loan type
    const rates: Record<string, number> = {
      PERSONAL: 8.5,
      HOME: 6.2,
      BUSINESS: 7.9,
      EDUCATION: 5.5,
      VEHICLE: 6.8,
    };
    const interestRate = rates[loanType] || 7.5;

    const newLoan = await prisma.loanApplication.create({
      data: {
        reference,
        userId: session.userId,
        accountId: account.id,
        loanType,
        requestedAmount: amount,
        durationMonths: months,
        interestRate,
        monthlyIncome: income,
        employmentStatus,
        purpose,
        status: "PENDING",
      },
      include: {
        account: true,
        user: true,
      },
    });

    await prisma.notification.create({
      data: {
        userId: session.userId,
        title: "Loan Application Submitted",
        message: `Your application for a $${amount.toFixed(2)} ${loanType} loan (${reference}) has been received and is pending credit review.`,
        type: "LOAN_UPDATE",
      },
    });

    await logAudit(
      session.userId,
      "LOAN_APPLICATION_SUBMITTED",
      `Customer submitted loan application ${reference} for $${amount.toFixed(2)}`
    );

    return NextResponse.json({
      success: true,
      message: "Loan application submitted successfully.",
      loan: {
        ...newLoan,
        createdAt: newLoan.createdAt.toISOString(),
        updatedAt: newLoan.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Loans POST error:", error);
    return NextResponse.json({ success: false, error: "Failed to submit loan application" }, { status: 500 });
  }
}
