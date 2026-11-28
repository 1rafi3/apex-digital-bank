export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse, logAudit } from "@/lib/server-auth";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getAuthenticatedUser(req);
    if (!session) return unauthorizedResponse();

    if (session.role !== "ADMIN" && session.role !== "STAFF") {
      return forbiddenResponse();
    }

    const customer = await prisma.user.findUnique({
      where: { id: params.id },
      include: {
        accounts: {
          orderBy: { createdAt: "asc" },
        },
        loans: {
          orderBy: { createdAt: "desc" },
          include: {
            repayments: { orderBy: { installmentNumber: "asc" } },
          },
        },
      },
    });

    if (!customer) {
      return NextResponse.json({ success: false, error: "Customer not found" }, { status: 404 });
    }

    const accountIds = customer.accounts.map((a) => a.id);
    const transactions = await prisma.transaction.findMany({
      where: {
        OR: [{ senderAccountId: { in: accountIds } }, { receiverAccountId: { in: accountIds } }],
      },
      include: {
        senderAccount: true,
        receiverAccount: true,
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({
      success: true,
      customer: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        role: customer.role,
        status: customer.status,
        phone: customer.phone,
        address: customer.address,
        twoFactorEnabled: customer.twoFactorEnabled,
        createdAt: customer.createdAt.toISOString(),
      },
      accounts: customer.accounts.map((a) => ({
        ...a,
        createdAt: a.createdAt.toISOString(),
        updatedAt: a.updatedAt.toISOString(),
      })),
      loans: customer.loans.map((l) => ({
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
      transactions: transactions.map((t) => ({
        ...t,
        createdAt: t.createdAt.toISOString(),
        updatedAt: t.updatedAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Customer GET [id] error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch customer profile" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getAuthenticatedUser(req);
    if (!session) return unauthorizedResponse();

    // Only Admin can activate, deactivate, or block customer accounts
    if (session.role !== "ADMIN") {
      return forbiddenResponse("Only administrators can update customer status or block accounts");
    }

    const { status } = await req.json();
    if (!["ACTIVE", "INACTIVE", "BLOCKED"].includes(status)) {
      return NextResponse.json({ success: false, error: "Invalid status" }, { status: 400 });
    }

    const updatedUser = await prisma.$transaction(async (tx) => {
      const u = await tx.user.update({
        where: { id: params.id },
        data: { status },
      });

      // If user is BLOCKED, also freeze all their accounts
      if (status === "BLOCKED") {
        await tx.bankAccount.updateMany({
          where: { userId: params.id },
          data: { status: "FROZEN" },
        });
      }

      await tx.notification.create({
        data: {
          userId: params.id,
          title: `Account Status Update: ${status}`,
          message:
            status === "BLOCKED"
              ? "Your banking account access has been blocked due to security/compliance policy."
              : `Your profile status was updated to ${status}.`,
          type: "SECURITY_ALERT",
        },
      });

      return u;
    });

    await logAudit(
      session.userId,
      `CUSTOMER_STATUS_${status}`,
      `Admin ${session.name} updated user ${updatedUser.email} status to ${status}`
    );

    return NextResponse.json({
      success: true,
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        status: updatedUser.status,
        createdAt: updatedUser.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Customer PATCH error:", error);
    return NextResponse.json({ success: false, error: "Failed to update customer status" }, { status: 500 });
  }
}
