export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse } from "@/lib/server-auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getAuthenticatedUser(req);
    if (!session) return unauthorizedResponse();

    const { searchParams } = new URL(req.url);
    const accountId = searchParams.get("accountId");
    const search = searchParams.get("search");
    const type = searchParams.get("type");
    const status = searchParams.get("status");
    const isSuspicious = searchParams.get("isSuspicious");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "10")));
    const skip = (page - 1) * limit;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const whereClause: any = {};

    // Customer role restriction: Only access transactions related to their own accounts
    if (session.role === "CUSTOMER") {
      const userAccounts = await prisma.bankAccount.findMany({
        where: { userId: session.userId },
        select: { id: true },
      });
      const accountIds = userAccounts.map((a) => a.id);

      if (accountId && accountIds.includes(accountId)) {
        whereClause.OR = [{ senderAccountId: accountId }, { receiverAccountId: accountId }];
      } else {
        whereClause.OR = [
          { senderAccountId: { in: accountIds } },
          { receiverAccountId: { in: accountIds } },
        ];
      }
    } else if (accountId) {
      whereClause.OR = [{ senderAccountId: accountId }, { receiverAccountId: accountId }];
    }

    if (type && type !== "ALL") {
      whereClause.type = type;
    }

    if (status && status !== "ALL") {
      whereClause.status = status;
    }

    if (isSuspicious === "true") {
      whereClause.isSuspicious = true;
    }

    if (startDate || endDate) {
      whereClause.createdAt = {};
      if (startDate) whereClause.createdAt.gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        whereClause.createdAt.lte = end;
      }
    }

    if (search) {
      const searchConditions = [
        { reference: { contains: search } },
        { description: { contains: search } },
        { senderAccount: { accountNumber: { contains: search } } },
        { receiverAccount: { accountNumber: { contains: search } } },
        { senderAccount: { user: { name: { contains: search } } } },
        { receiverAccount: { user: { name: { contains: search } } } },
      ];

      if (whereClause.OR) {
        whereClause.AND = [{ OR: whereClause.OR }, { OR: searchConditions }];
        delete whereClause.OR;
      } else {
        whereClause.OR = searchConditions;
      }
    }

    const [totalCount, transactions] = await Promise.all([
      prisma.transaction.count({ where: whereClause }),
      prisma.transaction.findMany({
        where: whereClause,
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
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
    ]);

    return NextResponse.json({
      success: true,
      transactions: transactions.map((t) => ({
        ...t,
        createdAt: t.createdAt.toISOString(),
        updatedAt: t.updatedAt.toISOString(),
      })),
      totalCount,
      page,
      totalPages: Math.ceil(totalCount / limit) || 1,
    });
  } catch (error) {
    console.error("Transactions GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch transactions" }, { status: 500 });
  }
}
