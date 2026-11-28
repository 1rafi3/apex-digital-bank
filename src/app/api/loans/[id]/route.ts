export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse } from "@/lib/server-auth";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getAuthenticatedUser(req);
    if (!session) return unauthorizedResponse();

    const loan = await prisma.loanApplication.findUnique({
      where: { id: params.id },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        account: { select: { id: true, accountNumber: true, accountType: true, balance: true } },
        repayments: { orderBy: { installmentNumber: "asc" } },
      },
    });

    if (!loan) {
      return NextResponse.json({ success: false, error: "Loan application not found" }, { status: 404 });
    }

    if (session.role === "CUSTOMER" && loan.userId !== session.userId) {
      return forbiddenResponse();
    }

    return NextResponse.json({
      success: true,
      loan: {
        ...loan,
        createdAt: loan.createdAt.toISOString(),
        updatedAt: loan.updatedAt.toISOString(),
        repayments: loan.repayments.map((r) => ({
          ...r,
          dueDate: r.dueDate.toISOString(),
          paidDate: r.paidDate?.toISOString() || null,
          createdAt: r.createdAt.toISOString(),
        })),
      },
    });
  } catch (error) {
    console.error("Loan GET [id] error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch loan details" }, { status: 500 });
  }
}
