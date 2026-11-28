"use client";

import React from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetAdminAnalyticsQuery } from "@/store/api/apiSlice";
import { formatCurrency } from "@/lib/utils";
import {
  Users,
  Wallet,
  Landmark,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  BadgeDollarSign,
  Sparkles,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const PIE_COLORS = ["#ea6a2a", "#34d399", "#f59e0b", "#a855f7", "#ec4899"];

export default function AdminDashboardPage() {
  const { data } = useGetAdminAnalyticsQuery(undefined, {
    pollingInterval: 30000,
  });

  const analytics = data?.analytics;

  return (
    <DashboardLayout allowedRoles={["ADMIN"]}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#ea6a2a]/15 text-[#ea6a2a] border border-[#ea6a2a]/30 uppercase">
              <Sparkles className="w-3 h-3" /> Executive Administration
            </div>
            <h1 className="text-2xl font-extrabold text-stone-900 dark:text-white tracking-tight mt-1.5">
              Apex Core Banking Analytics
            </h1>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Bank-wide macro indicators, asset balances, transactional volumes, and credit risk metrics
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin/loans"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white font-semibold text-xs shadow-lg shadow-[#ea6a2a]/25 transition-all"
            >
              <BadgeDollarSign className="w-4 h-4" />
              Loan Approvals ({analytics?.pendingLoanApplications || 0})
            </Link>
          </div>
        </div>

        {/* 4 Primary KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-3xl light-copper-panel dark:copper-glow-panel border border-stone-200 dark:border-white/[0.08] shadow-sm">
            <div className="flex items-center justify-between text-stone-500 dark:text-stone-300 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Bank Balance</span>
              <div className="p-2 rounded-xl bg-[#ea6a2a]/15 text-[#ea6a2a]">
                <Landmark className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black font-mono text-stone-900 dark:text-white">
              {formatCurrency(analytics?.totalBankBalance || 0)}
            </div>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-1 block">
              Total customer asset deposits
            </span>
          </div>

          <Link
            href="/admin/customers"
            className="obsidian-card p-5 hover:border-[#ea6a2a]/50 transition-all group"
          >
            <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Customers</span>
              <div className="p-2 rounded-xl bg-stone-100 dark:bg-white/[0.06] text-[#ea6a2a]">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black font-mono text-stone-900 dark:text-white">
              {analytics?.totalCustomers || 0}
            </div>
            <span className="text-[11px] text-[#ea6a2a] font-medium mt-1 block group-hover:underline">
              Manage accounts &amp; KYC →
            </span>
          </Link>

          <Link
            href="/admin/accounts"
            className="obsidian-card p-5 hover:border-emerald-500/50 transition-all group"
          >
            <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Active Bank Accounts</span>
              <div className="p-2 rounded-xl bg-stone-100 dark:bg-white/[0.06] text-emerald-500">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black font-mono text-stone-900 dark:text-white">
              {analytics?.totalBankAccounts || 0}
            </div>
            <span className="text-[11px] text-emerald-500 font-medium mt-1 block group-hover:underline">
              Manage status &amp; limits →
            </span>
          </Link>

          <Link
            href="/admin/transactions"
            className="obsidian-card p-5 hover:border-[#ea6a2a]/50 transition-all group"
          >
            <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Transactions</span>
              <div className="p-2 rounded-xl bg-stone-100 dark:bg-white/[0.06] text-amber-400">
                <ArrowLeftRight className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black font-mono text-stone-900 dark:text-white">
              {analytics?.totalTransactionsCount || 0}
            </div>
            <span className="text-[11px] text-amber-400 font-medium mt-1 block group-hover:underline">
              Audit ledger transactions →
            </span>
          </Link>
        </div>

        {/* Secondary KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="obsidian-card p-5 flex items-center justify-between">
            <div>
              <span className="text-xs uppercase text-stone-500 dark:text-stone-400 font-semibold block">
                Total Deposits Volume
              </span>
              <span className="text-xl font-bold font-mono text-emerald-500 mt-0.5 block">
                {formatCurrency(analytics?.totalDepositsVolume || 0)}
              </span>
            </div>
            <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-500">
              <ArrowDownLeft className="w-5 h-5" />
            </div>
          </div>

          <div className="obsidian-card p-5 flex items-center justify-between">
            <div>
              <span className="text-xs uppercase text-stone-500 dark:text-stone-400 font-semibold block">
                Total Withdrawals Volume
              </span>
              <span className="text-xl font-bold font-mono text-rose-500 mt-0.5 block">
                {formatCurrency(analytics?.totalWithdrawalsVolume || 0)}
              </span>
            </div>
            <div className="p-2.5 rounded-2xl bg-rose-500/10 text-rose-500">
              <ArrowUpRight className="w-5 h-5" />
            </div>
          </div>

          <Link
            href="/admin/loans"
            className="obsidian-card p-5 flex items-center justify-between hover:border-[#ea6a2a]/50 transition-all group"
          >
            <div>
              <span className="text-xs uppercase text-stone-500 dark:text-stone-400 font-semibold block">
                Pending Loan Applications
              </span>
              <span className="text-xl font-bold font-mono text-[#ea6a2a] mt-0.5 block">
                {analytics?.pendingLoanApplications || 0} Applications
              </span>
            </div>
            <div className="p-2.5 rounded-2xl bg-[#ea6a2a]/15 text-[#ea6a2a]">
              <BadgeDollarSign className="w-5 h-5" />
            </div>
          </Link>
        </div>

        {/* Analytics Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Monthly Transaction Volume */}
          <div className="obsidian-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-stone-900 dark:text-white">
                  Monthly Transaction Volume ($)
                </h3>
                <p className="text-xs text-stone-400">Rolling 6-month transaction turnover</p>
              </div>
            </div>

            <div className="h-64 w-full">
              {analytics?.monthlyTransactionVolume ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics.monthlyTransactionVolume}>
                    <defs>
                      <linearGradient id="adminVolume" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ea6a2a" stopOpacity={0.5} />
                        <stop offset="95%" stopColor="#ea6a2a" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(168,162,158,0.12)" />
                    <XAxis dataKey="month" stroke="#8c857e" fontSize={11} axisLine={false} tickLine={false} />
                    <YAxis stroke="#8c857e" fontSize={11} axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}`} />
                    <Tooltip
                      formatter={(val: any) => [`$${val}`, "Turnover"]}
                      contentStyle={{
                        backgroundColor: "#161311",
                        borderRadius: "14px",
                        border: "1px solid rgba(255,255,255,0.1)",
                        color: "#f7f5f3",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="volume"
                      stroke="#ea6a2a"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#adminVolume)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : null}
            </div>
          </div>

          {/* Chart 2: Deposit vs Withdrawal Comparative Bar Chart */}
          <div className="obsidian-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-stone-900 dark:text-white">
                  Deposits vs Withdrawals
                </h3>
                <p className="text-xs text-stone-400">Monthly inflow compared with total cash outflows</p>
              </div>
            </div>

            <div className="h-64 w-full">
              {analytics?.depositVsWithdrawal ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.depositVsWithdrawal}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(168,162,158,0.12)" />
                    <XAxis dataKey="month" stroke="#8c857e" fontSize={11} axisLine={false} tickLine={false} />
                    <YAxis stroke="#8c857e" fontSize={11} axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}`} />
                    <Tooltip
                      formatter={(val: any) => [`$${val}`, "Volume"]}
                      contentStyle={{
                        backgroundColor: "#161311",
                        borderRadius: "14px",
                        border: "1px solid rgba(255,255,255,0.1)",
                        color: "#f7f5f3",
                        fontSize: "12px",
                      }}
                    />
                    <Legend />
                    <Bar dataKey="deposits" fill="#34d399" radius={[6, 6, 0, 0]} name="Deposits" />
                    <Bar dataKey="withdrawals" fill="#ea6a2a" radius={[6, 6, 0, 0]} name="Withdrawals" />
                  </BarChart>
                </ResponsiveContainer>
              ) : null}
            </div>
          </div>

          {/* Chart 3: Account Distribution by Type */}
          <div className="obsidian-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-stone-900 dark:text-white">
                  Account Type Distribution
                </h3>
                <p className="text-xs text-stone-400">Savings vs Current vs Commercial accounts</p>
              </div>
            </div>

            <div className="h-60 w-full">
              {analytics?.accountDistribution ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.accountDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={4}
                      dataKey="totalBalance"
                      nameKey="type"
                    >
                      {analytics.accountDistribution.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={PIE_COLORS[index % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: any) => [`$${val}`, "Asset Holdings"]}
                      contentStyle={{
                        backgroundColor: "#161311",
                        borderRadius: "14px",
                        border: "1px solid rgba(255,255,255,0.1)",
                        color: "#f7f5f3",
                        fontSize: "12px",
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : null}
            </div>
          </div>

          {/* Chart 4: Loan Approval Statistics */}
          <div className="obsidian-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-stone-900 dark:text-white">
                  Loan Applications by Status
                </h3>
                <p className="text-xs text-stone-400">Total volume and decision distribution</p>
              </div>
            </div>

            <div className="h-60 w-full">
              {analytics?.loanApprovalStatistics ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.loanApprovalStatistics}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(168,162,158,0.12)" />
                    <XAxis dataKey="status" stroke="#8c857e" fontSize={11} axisLine={false} tickLine={false} />
                    <YAxis stroke="#8c857e" fontSize={11} axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}`} />
                    <Tooltip
                      formatter={(val: any) => [`$${val}`, "Amount"]}
                      contentStyle={{
                        backgroundColor: "#161311",
                        borderRadius: "14px",
                        border: "1px solid rgba(255,255,255,0.1)",
                        color: "#f7f5f3",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="amount" fill="#ea6a2a" radius={[6, 6, 0, 0]} name="Loan Volume" />
                  </BarChart>
                </ResponsiveContainer>
              ) : null}
            </div>
          </div>

          {/* Chart 5: Daily / Monthly Banking Activity Breakdown */}
          <div className="lg:col-span-2 obsidian-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-stone-900 dark:text-white">
                  Daily Banking Activity Breakdown
                </h3>
                <p className="text-xs text-stone-400">
                  Transfers, deposits, and counter withdrawals across the active 7-day cycle
                </p>
              </div>
            </div>

            <div className="h-64 w-full">
              {analytics?.monthlyBankingActivity ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.monthlyBankingActivity}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(168,162,158,0.12)" />
                    <XAxis dataKey="day" stroke="#8c857e" fontSize={11} axisLine={false} tickLine={false} />
                    <YAxis stroke="#8c857e" fontSize={11} axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}`} />
                    <Tooltip
                      formatter={(val: any) => [`$${val}`, "Volume"]}
                      contentStyle={{
                        backgroundColor: "#161311",
                        borderRadius: "14px",
                        border: "1px solid rgba(255,255,255,0.1)",
                        color: "#f7f5f3",
                        fontSize: "12px",
                      }}
                    />
                    <Legend />
                    <Bar dataKey="transfers" fill="#ea6a2a" radius={[5, 5, 0, 0]} name="Transfers" />
                    <Bar dataKey="deposits" fill="#34d399" radius={[5, 5, 0, 0]} name="Deposits" />
                    <Bar dataKey="withdrawals" fill="#f59e0b" radius={[5, 5, 0, 0]} name="Withdrawals" />
                  </BarChart>
                </ResponsiveContainer>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
