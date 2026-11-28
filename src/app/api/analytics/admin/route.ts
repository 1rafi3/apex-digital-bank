export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse } from "@/lib/server-auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getAuthenticatedUser(req);
    if (!session) return unauthorizedResponse();

    if (session.role !== "ADMIN" && session.role !== "STAFF") {
      return forbiddenResponse("Analytics access restricted");
    }

    const [
      totalCustomers,
      totalBankAccounts,
      accountsSum,
      totalTransactionsCount,
      pendingLoansCount,
      pendingRequestsCount,
      allAccounts,
      allTransactions,
      allLoans,
    ] = await Promise.all([
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.bankAccount.count(),
      prisma.bankAccount.aggregate({ _sum: { balance: true } }),
      prisma.transaction.count(),
      prisma.loanApplication.count({ where: { status: { in: ["PENDING", "UNDER_REVIEW"] } } }),
      prisma.depositWithdrawalRequest.count({ where: { status: "PENDING" } }),
      prisma.bankAccount.findMany({ select: { accountType: true, balance: true } }),
      prisma.transaction.findMany({
        where: { status: "COMPLETED" },
        select: { type: true, amount: true, createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 500,
      }),
      prisma.loanApplication.findMany({ select: { status: true, requestedAmount: true } }),
    ]);

    // Calculate Deposit & Withdrawal totals
    let totalDepositsVolume = 0;
    let totalWithdrawalsVolume = 0;

    allTransactions.forEach((t) => {
      if (t.type === "DEPOSIT" || t.type === "LOAN_DISBURSEMENT") {
        totalDepositsVolume += t.amount;
      } else if (t.type === "WITHDRAWAL" || t.type === "LOAN_REPAYMENT") {
        totalWithdrawalsVolume += t.amount;
      }
    });

    // Account Distribution
    const distributionMap: Record<string, { count: number; totalBalance: number }> = {
      SAVINGS: { count: 0, totalBalance: 0 },
      CURRENT: { count: 0, totalBalance: 0 },
      BUSINESS: { count: 0, totalBalance: 0 },
    };

    allAccounts.forEach((acc) => {
      if (distributionMap[acc.accountType]) {
        distributionMap[acc.accountType].count += 1;
        distributionMap[acc.accountType].totalBalance += acc.balance;
      } else {
        distributionMap[acc.accountType] = { count: 1, totalBalance: acc.balance };
      }
    });

    const accountDistribution = Object.entries(distributionMap).map(([type, data]) => ({
      type,
      count: data.count,
      totalBalance: Math.round(data.totalBalance * 100) / 100,
    }));

    // Monthly Transaction Volume & Deposit vs Withdrawal
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlyMap: Record<string, { volume: number; count: number; deposits: number; withdrawals: number }> = {};

    // Initialize past 6 months
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${monthNames[d.getMonth()]}`;
      monthlyMap[key] = { volume: 0, count: 0, deposits: 0, withdrawals: 0 };
    }

    allTransactions.forEach((t) => {
      const d = new Date(t.createdAt);
      const key = monthNames[d.getMonth()];
      if (monthlyMap[key]) {
        monthlyMap[key].volume += t.amount;
        monthlyMap[key].count += 1;
        if (t.type === "DEPOSIT" || t.type === "LOAN_DISBURSEMENT") {
          monthlyMap[key].deposits += t.amount;
        } else if (t.type === "WITHDRAWAL" || t.type === "TRANSFER") {
          monthlyMap[key].withdrawals += t.amount;
        }
      }
    });

    const monthlyTransactionVolume = Object.entries(monthlyMap).map(([month, data]) => ({
      month,
      volume: Math.round(data.volume * 100) / 100,
      count: data.count,
    }));

    const depositVsWithdrawal = Object.entries(monthlyMap).map(([month, data]) => ({
      month,
      deposits: Math.round(data.deposits * 100) / 100,
      withdrawals: Math.round(data.withdrawals * 100) / 100,
    }));

    // Loan Approval Statistics
    const loanStatusMap: Record<string, { count: number; amount: number }> = {
      PENDING: { count: 0, amount: 0 },
      UNDER_REVIEW: { count: 0, amount: 0 },
      ACTIVE: { count: 0, amount: 0 },
      COMPLETED: { count: 0, amount: 0 },
      REJECTED: { count: 0, amount: 0 },
    };

    allLoans.forEach((l) => {
      if (loanStatusMap[l.status]) {
        loanStatusMap[l.status].count += 1;
        loanStatusMap[l.status].amount += l.requestedAmount;
      }
    });

    const loanApprovalStatistics = Object.entries(loanStatusMap).map(([status, data]) => ({
      status,
      count: data.count,
      amount: Math.round(data.amount * 100) / 100,
    }));

    // Monthly Banking Activity (Past 7 days)
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const dailyMap: Record<string, { transfers: number; deposits: number; withdrawals: number }> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayKey = dayNames[d.getDay()];
      dailyMap[dayKey] = { transfers: 0, deposits: 0, withdrawals: 0 };
    }

    allTransactions.forEach((t) => {
      const d = new Date(t.createdAt);
      const dayKey = dayNames[d.getDay()];
      if (dailyMap[dayKey]) {
        if (t.type === "TRANSFER") dailyMap[dayKey].transfers += t.amount;
        else if (t.type === "DEPOSIT") dailyMap[dayKey].deposits += t.amount;
        else if (t.type === "WITHDRAWAL") dailyMap[dayKey].withdrawals += t.amount;
      }
    });

    const monthlyBankingActivity = Object.entries(dailyMap).map(([day, data]) => ({
      day,
      transfers: Math.round(data.transfers * 100) / 100,
      deposits: Math.round(data.deposits * 100) / 100,
      withdrawals: Math.round(data.withdrawals * 100) / 100,
    }));

    return NextResponse.json({
      success: true,
      analytics: {
        totalCustomers,
        totalBankAccounts,
        totalBankBalance: Math.round((accountsSum._sum.balance || 0) * 100) / 100,
        totalDepositsVolume: Math.round(totalDepositsVolume * 100) / 100,
        totalWithdrawalsVolume: Math.round(totalWithdrawalsVolume * 100) / 100,
        totalTransactionsCount,
        pendingLoanApplications: pendingLoansCount,
        pendingRequestsCount,
        monthlyTransactionVolume,
        depositVsWithdrawal,
        accountDistribution,
        loanApprovalStatistics,
        monthlyBankingActivity,
      },
    });
  } catch (error) {
    console.error("Admin Analytics error:", error);
    return NextResponse.json({ success: false, error: "Failed to generate analytics" }, { status: 500 });
  }
}
