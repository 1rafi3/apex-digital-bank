export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse, logAudit } from "@/lib/server-auth";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getAuthenticatedUser(req);
    if (!session) return unauthorizedResponse();

    // Staff and Admin can flag transactions
    if (session.role !== "STAFF" && session.role !== "ADMIN") {
      return forbiddenResponse("Only bank staff or administrators can flag transactions.");
    }

    const { reason } = await req.json();

    const transaction = await prisma.transaction.findUnique({
      where: { id: params.id },
    });

    if (!transaction) {
      return NextResponse.json({ success: false, error: "Transaction not found" }, { status: 404 });
    }

    const updated = await prisma.transaction.update({
      where: { id: params.id },
      data: {
        isSuspicious: true,
        suspiciousReason: reason || "Flagged manually by banking staff for compliance review",
        flaggedBy: `${session.name} (${session.role})`,
      },
      include: {
        senderAccount: true,
        receiverAccount: true,
      },
    });

    await logAudit(
      session.userId,
      "TRANSACTION_FLAGGED",
      `Transaction ${transaction.reference} flagged as suspicious: ${reason || "Manual review required"}`
    );

    return NextResponse.json({
      success: true,
      transaction: {
        ...updated,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Flag transaction error:", error);
    return NextResponse.json({ success: false, error: "Failed to flag transaction" }, { status: 500 });
  }
}
