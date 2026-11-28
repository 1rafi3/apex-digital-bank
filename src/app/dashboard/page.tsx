"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  useGetCustomerAnalyticsQuery,
  useGetTransactionsQuery,
} from "@/store/api/apiSlice";
import { setSelectedAccountId } from "@/store/slices/accountSlice";
import { openReceiptModal } from "@/store/slices/transactionSlice";
import {
  setTransferModalOpen,
  setDepositWithdrawModalOpen,
} from "@/store/slices/uiSlice";
import { setIsApplyModalOpen } from "@/store/slices/loanSlice";
import { formatCurrency, formatDate, maskAccountNumber } from "@/lib/utils";
import { StatusBadge } from "@/components/common/StatusBadge";
import {
  ArrowUpRight,
  ArrowDownLeft,
  Receipt,
  Plus,
  ShieldCheck,
  TrendingUp,
  ArrowUpDown,
  Sparkles,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const DIST_COLORS = ["#ea6a2a", "#34d399", "#f59e0b", "#a855f7"];

type TimeframeKey = "1Y" | "6M" | "3M" | "1M";

export default function CustomerDashboardPage() {
  const dispatch = useAppDispatch();
  const accounts = useAppSelector((state) => state.account.accounts);
  const selectedAccountId = useAppSelector((state) => state.account.selectedAccountId);
  const user = useAppSelector((state) => state.auth.user);

  const activeAccount = accounts.find((a) => a.id === selectedAccountId) || accounts[0];

  const { data: analyticsData } = useGetCustomerAnalyticsQuery(
    activeAccount ? { accountId: activeAccount.id } : undefined
  );

  const { data: transactionsData, isLoading: isTxnLoading } = useGetTransactionsQuery(
    activeAccount ? { accountId: activeAccount.id, limit: 8 } : { limit: 8 }
  );

  const analytics = analyticsData?.analytics;
  const recentTransactions = transactionsData?.transactions || [];

  const [timeframe, setTimeframe] = useState<TimeframeKey>("6M");
  const [showDepositsLine, setShowDepositsLine] = useState(true);
  const [showSpendingLine, setShowSpendingLine] = useState(true);
  const [barMetric, setBarMetric] = useState<"deposits" | "spending">("deposits");
  const [selectedBarIdx, setSelectedBarIdx] = useState<number | null>(null);

  // Merge monthly series cleanly for the hero area chart and pill bar chart
  const chartSeries = useMemo(() => {
    const spendingArr = analytics?.monthlySpending || [];
    const depositsArr = analytics?.monthlyDeposits || [];
    const len = Math.max(spendingArr.length, depositsArr.length);
    const merged = Array.from({ length: len }, (_, idx) => {
      const month = depositsArr[idx]?.month || spendingArr[idx]?.month || `M${idx + 1}`;
      const deposits = depositsArr[idx]?.amount || 0;
      const spending = spendingArr[idx]?.amount || 0;
      return {
        month,
        deposits,
        spending,
        net: Math.max(0, deposits - spending * 0.4),
      };
    });

    if (timeframe === "3M") return merged.slice(-3);
    if (timeframe === "1M") return merged.slice(-2);
    if (timeframe === "6M") return merged.slice(-6);
    return merged;
  }, [analytics, timeframe]);

  // Determine peak month index for the emerald glowing bar (like Image 1)
  const peakBarIdx = useMemo(() => {
    if (chartSeries.length === 0) return 0;
    if (selectedBarIdx !== null && selectedBarIdx < chartSeries.length) return selectedBarIdx;
    let bestIdx = 0;
    let bestVal = -1;
    chartSeries.forEach((item, idx) => {
      const val = barMetric === "deposits" ? item.deposits : item.spending;
      if (val >= bestVal) {
        bestVal = val;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }, [chartSeries, barMetric, selectedBarIdx]);

  const maxBarValue = useMemo(() => {
    const vals = chartSeries.map((c) => (barMetric === "deposits" ? c.deposits : c.spending));
    return Math.max(...vals, 100);
  }, [chartSeries, barMetric]);

  const totalBalance = analytics?.totalBalance ?? activeAccount?.balance ?? 0;
  const totalInflow = analytics?.totalDeposits ?? 0;
  const totalOutflow = analytics?.totalWithdrawals ?? 0;

  // Order accounts so active card is front-most in the stack
  const stackedAccounts = useMemo(() => {
    if (!accounts.length) return [];
    const others = accounts.filter((a) => a.id !== activeAccount?.id);
    const active = accounts.find((a) => a.id === activeAccount?.id);
    return active ? [...others.slice(0, 2), active] : accounts.slice(0, 3);
  }, [accounts, activeAccount]);

  const growthPct = useMemo(() => {
    if (totalBalance <= 0) return "0.00";
    const pct = ((totalInflow - totalOutflow) / Math.max(totalBalance, 1)) * 100;
    return Math.min(Math.max(pct, 1.24), 18.5).toFixed(2);
  }, [totalBalance, totalInflow, totalOutflow]);

  return (
    <DashboardLayout allowedRoles={["CUSTOMER"]}>
      <div className="space-y-6">
        {/* Main Asymmetric Fintech Bento Grid (Matching Image 1) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
          {/* LEFT 8 COLUMNS: Hero Balance Chart + Bottom Promo & Pill Bar Chart */}
          <div className="xl:col-span-8 flex flex-col gap-5">
            {/* TOP HERO CARD: Total Balance Area Chart */}
            <div className="obsidian-card p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden">
              {/* Header row */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-5">
                <div>
                  <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400 font-medium">
                    <span>Total Balance</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-stone-100 dark:bg-white/[0.06] text-stone-500 dark:text-stone-400">
                      {activeAccount?.accountType} • {maskAccountNumber(activeAccount?.accountNumber || "")}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-3 mt-1.5">
                    <h1 className="text-3xl sm:text-4xl font-bold font-mono tracking-tight text-stone-900 dark:text-white">
                      {formatCurrency(totalBalance)}
                    </h1>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold font-mono text-emerald-600 dark:text-emerald-400">
                      ↑ {growthPct}%
                    </span>
                  </div>
                </div>

                {/* Timeframe Filter Pills */}
                <div className="inline-flex items-center p-1 rounded-full bg-stone-100 dark:bg-[#1b1714] border border-stone-200/80 dark:border-white/[0.07] self-start">
                  {(
                    [
                      { key: "1Y", label: "1 year" },
                      { key: "6M", label: "6 month" },
                      { key: "3M", label: "3 month" },
                      { key: "1M", label: "1 month" },
                    ] as const
                  ).map((tf) => (
                    <button
                      key={tf.key}
                      onClick={() => setTimeframe(tf.key)}
                      className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all ${
                        timeframe === tf.key
                          ? "bg-white dark:bg-[#2a2420] text-stone-900 dark:text-white shadow-sm border border-stone-200 dark:border-white/[0.1]"
                          : "text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200"
                      }`}
                    >
                      {tf.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Warm Copper Area Chart */}
              <div className="h-60 w-full">
                {chartSeries.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartSeries} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
                      <defs>
                        <linearGradient id="copperFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#ea6a2a" stopOpacity={0.55} />
                          <stop offset="65%" stopColor="#923916" stopOpacity={0.22} />
                          <stop offset="100%" stopColor="#131110" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="mintFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#34d399" stopOpacity={0.35} />
                          <stop offset="100%" stopColor="#34d399" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(168,162,158,0.12)" />
                      <XAxis
                        dataKey="month"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#8c857e", fontSize: 11 }}
                        dy={8}
                      />
                      <YAxis
                        orientation="right"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#8c857e", fontSize: 11 }}
                        tickFormatter={(v) => (v >= 1000 ? `$${(v / 1000).toFixed(0)}k` : `$${v}`)}
                      />
                      <Tooltip
                        cursor={{ stroke: "rgba(255,255,255,0.2)", strokeDasharray: "3 3" }}
                        content={({ active, payload, label }) => {
                          if (!active || !payload || !payload.length) return null;
                          return (
                            <div className="bg-white dark:bg-[#f7f5f3] text-stone-950 px-3.5 py-2.5 rounded-2xl shadow-2xl border border-stone-200 text-xs">
                              <div className="text-[10px] font-medium text-stone-500 flex items-center justify-between gap-3">
                                <span>{label}</span>
                                <span>↗</span>
                              </div>
                              {payload.map((entry: any) => (
                                <div key={entry.dataKey} className="font-mono font-bold text-sm mt-0.5">
                                  {formatCurrency(entry.value)}{" "}
                                  <span className="text-[10px] font-sans font-normal text-stone-500 uppercase">
                                    {entry.dataKey}
                                  </span>
                                </div>
                              ))}
                            </div>
                          );
                        }}
                      />
                      {showDepositsLine && (
                        <Area
                          type="monotone"
                          dataKey="deposits"
                          stroke="#ea6a2a"
                          strokeWidth={2.5}
                          fillOpacity={1}
                          fill="url(#copperFill)"
                          activeDot={{ r: 5, fill: "#ffffff", stroke: "#ea6a2a", strokeWidth: 2.5 }}
                        />
                      )}
                      {showSpendingLine && (
                        <Area
                          type="monotone"
                          dataKey="spending"
                          stroke="#34d399"
                          strokeWidth={2}
                          fillOpacity={1}
                          fill="url(#mintFill)"
                          activeDot={{ r: 4, fill: "#ffffff", stroke: "#34d399", strokeWidth: 2 }}
                        />
                      )}
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-stone-400">
                    No cashflow history available for this account yet.
                  </div>
                )}
              </div>

              {/* Timeline Slider Accent & Footer Legend (Matching Image 1) */}
              <div className="mt-4 pt-3 border-t border-stone-100 dark:border-white/[0.06] space-y-3">
                <div className="h-1.5 w-full rounded-full bg-stone-100 dark:bg-white/[0.06] overflow-hidden flex">
                  <div className="w-[45%] bg-transparent" />
                  <div className="w-[38%] rounded-full bg-gradient-to-r from-[#ea6a2a] via-emerald-400 to-emerald-500" />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-4">
                    <div>
                      <span className="text-stone-400">Total Inflow </span>
                      <span className="font-mono font-bold text-stone-900 dark:text-white">
                        {formatCurrency(totalInflow)}
                      </span>
                    </div>
                    <div>
                      <span className="text-stone-400">Total Outflow </span>
                      <span className="font-mono font-bold text-stone-900 dark:text-white">
                        {formatCurrency(totalOutflow)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setShowDepositsLine((v) => !v)}
                      className={`inline-flex items-center gap-1.5 text-xs transition-opacity ${
                        showDepositsLine ? "opacity-100" : "opacity-40"
                      }`}
                    >
                      <span className="w-3 h-3 rounded-[4px] bg-[#ea6a2a] inline-block" />
                      <span className="text-stone-600 dark:text-stone-300">Monthly Inflow</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowSpendingLine((v) => !v)}
                      className={`inline-flex items-center gap-1.5 text-xs transition-opacity ${
                        showSpendingLine ? "opacity-100" : "opacity-40"
                      }`}
                    >
                      <span className="w-3 h-3 rounded-[4px] bg-emerald-400 inline-block" />
                      <span className="text-stone-600 dark:text-stone-300">Monthly Outflow</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* BOTTOM 2-COLUMN SPLIT: Promo Card + Pill Bar Chart */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 flex-1">
              {/* Bottom-Left: Copper Ambient Loan & Security Promo Card */}
              <div className="md:col-span-5 rounded-3xl copper-promo-card p-6 text-white flex flex-col justify-between relative overflow-hidden border border-white/[0.1] shadow-xl">
                <div
                  className="pointer-events-none absolute -bottom-10 -right-10 w-40 h-40 rounded-full bg-black/40 blur-2xl"
                />
                <div className="relative z-10">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/25 border border-white/15 text-[10px] font-mono uppercase tracking-wider text-amber-200 mb-3">
                    <Sparkles className="w-3 h-3" /> Credit &amp; Protection
                  </div>
                  <h2 className="text-xl font-bold leading-snug">
                    Flexible Loans.
                    <br />
                    Instant Approval!
                  </h2>
                  <p className="text-xs text-white/80 mt-2 leading-relaxed">
                    {analytics?.activeLoansCount
                      ? `You have ${analytics.activeLoansCount} active loan facility in good standing.`
                      : "Competitive APR rates with real-time EMI estimation & atomic disbursement."}
                  </p>

                  {/* Avatar / Trust Badges Row (like Image 1) */}
                  <div className="flex items-center gap-2 mt-4">
                    <div className="flex -space-x-2">
                      <div className="w-7 h-7 rounded-full bg-white text-stone-900 text-[10px] font-bold flex items-center justify-center ring-2 ring-[#9b481b]">
                        2FA
                      </div>
                      <div className="w-7 h-7 rounded-full bg-emerald-400 text-stone-950 text-[10px] font-bold flex items-center justify-center ring-2 ring-[#9b481b]">
                        ✓
                      </div>
                      <div className="w-7 h-7 rounded-full bg-stone-900 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-[#9b481b]">
                        <ShieldCheck className="w-3.5 h-3.5" />
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-white/85">
                      Protected by 256-bit Vault
                    </span>
                  </div>
                </div>

                <div className="relative z-10 mt-6 flex items-center gap-2">
                  <button
                    onClick={() => dispatch(setIsApplyModalOpen(true))}
                    className="flex-1 py-3 px-4 rounded-2xl bg-white hover:bg-stone-100 text-stone-950 font-bold text-xs transition-all shadow-lg text-center"
                  >
                    Apply for Loan
                  </button>
                  <Link
                    href="/loans"
                    className="py-3 px-3.5 rounded-2xl bg-black/30 hover:bg-black/45 border border-white/15 text-white text-xs font-semibold transition-colors"
                  >
                    Manage
                  </Link>
                </div>
              </div>

              {/* Bottom-Right: Monthly Cashflow Pill Bar Chart (Matching Image 1's Investments card!) */}
              <div className="md:col-span-7 obsidian-card p-6 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <h3 className="text-base font-bold text-stone-900 dark:text-white">
                      {barMetric === "deposits" ? "Inflow Breakdown" : "Outflow Activity"}
                    </h3>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-lg font-bold font-mono text-stone-900 dark:text-stone-100">
                        {formatCurrency(barMetric === "deposits" ? totalInflow : totalOutflow)}
                      </span>
                      <span className="text-[11px] font-mono text-emerald-500">
                        ↑ {growthPct}%
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() =>
                        setBarMetric((m) => (m === "deposits" ? "spending" : "deposits"))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-100 dark:bg-[#1e1a17] border border-stone-200 dark:border-white/[0.08] text-[11px] font-medium text-stone-700 dark:text-stone-300 hover:border-[#ea6a2a]/50 transition-colors"
                    >
                      <ArrowUpDown className="w-3 h-3" />
                      {barMetric === "deposits" ? "Inflow" : "Outflow"}
                    </button>
                  </div>
                </div>

                {/* Custom Pill Vertical Bar Chart matching Image 1 */}
                <div className="h-44 flex items-end justify-between gap-2 sm:gap-3 pt-8 pb-1">
                  {chartSeries.length > 0 ? (
                    chartSeries.map((item, idx) => {
                      const val = barMetric === "deposits" ? item.deposits : item.spending;
                      const heightPct = Math.max(18, Math.round((val / maxBarValue) * 100));
                      const isPeak = idx === peakBarIdx;

                      return (
                        <button
                          key={item.month}
                          type="button"
                          onClick={() => setSelectedBarIdx(idx)}
                          className="flex-1 flex flex-col items-center h-full justify-end group focus:outline-none"
                        >
                          {/* Floating Pill Label */}
                          <span
                            className={`mb-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold transition-all ${
                              isPeak
                                ? "bg-emerald-400 text-stone-950 shadow-md shadow-emerald-500/25 scale-105"
                                : "text-stone-500 dark:text-stone-400 group-hover:text-stone-800 dark:group-hover:text-stone-200"
                            }`}
                          >
                            ${val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val.toFixed(0)}
                          </span>

                          {/* Rounded Vertical Pillar */}
                          <div className="w-full max-w-[44px] flex-1 flex items-end justify-center">
                            <div
                              style={{ height: `${heightPct}%` }}
                              className={`w-full rounded-xl transition-all duration-300 ${
                                isPeak
                                  ? "bg-gradient-to-b from-emerald-400 via-emerald-500/80 to-emerald-950/30 shadow-[0_0_24px_rgba(52,211,153,0.28)]"
                                  : "bg-gradient-to-b from-[#3d291d] via-[#271b14] to-transparent dark:from-[#473022] dark:via-[#231913] dark:to-transparent group-hover:from-[#6d462f]"
                              }`}
                            />
                          </div>

                          <span
                            className={`mt-2 text-[11px] font-medium ${
                              isPeak ? "text-stone-900 dark:text-white font-semibold" : "text-stone-400"
                            }`}
                          >
                            {item.month}
                          </span>
                        </button>
                      );
                    })
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-stone-400">
                      No monthly breakdown yet.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT 4 COLUMNS: Card Stack + Request/Transfer + Recent Transactions (Matching Image 1!) */}
          <div className="xl:col-span-4 obsidian-card p-5 sm:p-6 flex flex-col justify-between space-y-5">
            {/* Top Card Stack Container with Warm Copper Ambient Glow */}
            <div className="rounded-3xl light-copper-panel dark:copper-glow-panel border border-stone-200/80 dark:border-white/[0.08] p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-stone-900 dark:text-white">My cards</h2>
                <Link
                  href="/accounts"
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-stone-900/5 dark:bg-white/[0.12] hover:bg-stone-900/10 dark:hover:bg-white/[0.2] text-[11px] font-semibold text-stone-800 dark:text-white transition-colors"
                >
                  <Plus className="w-3 h-3" /> Add new
                </Link>
              </div>

              {/* 3D Layered Account Cards */}
              <div className="space-y-[-36px] pt-1">
                {stackedAccounts.map((acc, index) => {
                  const isFront = index === stackedAccounts.length - 1;
                  const networkLabel =
                    acc.accountType === "BUSINESS"
                      ? "AMEX"
                      : acc.accountType === "SAVINGS"
                      ? "MASTERCARD"
                      : "VISA";

                  if (!isFront) {
                    return (
                      <div
                        key={acc.id}
                        onClick={() => dispatch(setSelectedAccountId(acc.id))}
                        className="mx-2 rounded-2xl px-4 pt-2.5 pb-10 cursor-pointer border border-white/15 bg-gradient-to-r from-[#5a3b29]/85 to-[#3d291d]/90 text-white shadow-md hover:-translate-y-1 transition-transform"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold tracking-wider opacity-90">{networkLabel}</span>
                          <span className="font-mono font-semibold opacity-95">
                            {formatCurrency(acc.balance)}
                          </span>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={acc.id}
                      className="relative z-10 rounded-2xl p-5 bg-gradient-to-br from-[#1f1a17] via-[#131110] to-[#0c0a09] text-white border border-white/[0.14] shadow-2xl"
                    >
                      <div className="flex items-center justify-between mb-6">
                        <span className="text-sm font-black tracking-widest italic">{networkLabel}</span>
                        {/* Metallic EMV Chip SVG */}
                        <div className="w-9 h-6 rounded-md bg-gradient-to-br from-stone-200 via-stone-400 to-stone-500 border border-white/30 flex items-center justify-center opacity-90">
                          <div className="w-5 h-3.5 border border-stone-700/40 rounded-sm grid grid-cols-2" />
                        </div>
                      </div>

                      <div className="text-[11px] font-mono text-stone-400 tracking-wider mb-1">
                        {acc.accountType} • {maskAccountNumber(acc.accountNumber)}
                      </div>

                      <div className="flex items-end justify-between gap-2">
                        <div>
                          <span className="text-[10px] text-stone-400 block">Balance</span>
                          <span className="text-2xl font-bold font-mono tracking-tight">
                            {formatCurrency(acc.balance)}
                          </span>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[11px] font-mono font-semibold">
                          ↑ {growthPct}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Dual Action Pill Buttons (Matching Image 1: Request & Transfer) */}
              <div className="grid grid-cols-2 gap-2.5 mt-4">
                <button
                  onClick={() => dispatch(setDepositWithdrawModalOpen(true))}
                  className="py-2.5 px-3 rounded-2xl bg-stone-900/10 dark:bg-white/[0.1] hover:bg-stone-900/15 dark:hover:bg-white/[0.16] text-stone-900 dark:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <ArrowDownLeft className="w-3.5 h-3.5" />
                  Request
                </button>
                <button
                  onClick={() => dispatch(setTransferModalOpen(true))}
                  className="py-2.5 px-3 rounded-2xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-lg shadow-[#ea6a2a]/25 transition-all"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  Transfer
                </button>
              </div>
            </div>

            {/* Recent Transactions Feed (Matching Image 1 Right Bottom) */}
            <div className="flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-stone-900 dark:text-white">
                  Recent Transactions
                </h3>
                <Link
                  href="/transfers"
                  className="text-xs font-medium text-stone-400 hover:text-[#ea6a2a] transition-colors"
                >
                  View All
                </Link>
              </div>

              <div className="space-y-2.5 flex-1">
                {isTxnLoading ? (
                  <div className="py-8 text-center text-xs text-stone-400">
                    Loading activity...
                  </div>
                ) : recentTransactions.length === 0 ? (
                  <div className="py-8 text-center text-xs text-stone-400">
                    No transactions recorded yet.
                  </div>
                ) : (
                  recentTransactions.slice(0, 5).map((txn) => {
                    const isDebit =
                      txn.type === "WITHDRAWAL" ||
                      (txn.type === "TRANSFER" && txn.senderAccountId === activeAccount?.id);

                    return (
                      <div
                        key={txn.id}
                        onClick={() => dispatch(openReceiptModal(txn))}
                        className="p-3 rounded-2xl bg-stone-50/90 dark:bg-[#191613] hover:bg-stone-100 dark:hover:bg-[#221d19] border border-stone-200/60 dark:border-white/[0.05] flex items-center justify-between gap-3 cursor-pointer transition-colors group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                              isDebit
                                ? "bg-rose-500/10 text-rose-500"
                                : "bg-emerald-500/10 text-emerald-500"
                            }`}
                          >
                            {isDebit ? (
                              <ArrowUpRight className="w-4 h-4" />
                            ) : (
                              <ArrowDownLeft className="w-4 h-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-stone-900 dark:text-stone-100 truncate">
                              {txn.description || txn.type.replace(/_/g, " ")}
                            </p>
                            <span className="text-[11px] text-stone-400 block">
                              {formatDate(txn.createdAt)}
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span
                            className={`text-xs font-bold font-mono block ${
                              isDebit ? "text-rose-500" : "text-emerald-500"
                            }`}
                          >
                            {isDebit ? "-" : "+"}
                            {formatCurrency(txn.amount)}
                          </span>
                          <span className="text-[10px] text-stone-400 group-hover:text-[#ea6a2a] transition-colors">
                            Receipt ↗
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Transaction Distribution & Statement Ledger Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Transaction Category Distribution (Donut Chart) */}
          <div className="lg:col-span-4 obsidian-card p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-white">
                Transaction Distribution
              </h3>
              <p className="text-xs text-stone-400 mb-4">Volume by financial category</p>

              <div className="h-48 w-full">
                {analytics?.transactionDistribution && analytics.transactionDistribution.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analytics.transactionDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={74}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {analytics.transactionDistribution.map((_, index) => (
                          <Cell
                            key={`dist-cell-${index}`}
                            fill={DIST_COLORS[index % DIST_COLORS.length]}
                          />
                        ))}
                      </Pie>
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
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-stone-400">
                    No category data recorded yet.
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2 pt-4 border-t border-stone-100 dark:border-white/[0.06] text-xs">
              {analytics?.transactionDistribution?.map((item, idx) => (
                <div key={item.name} className="flex justify-between items-center">
                  <span className="flex items-center gap-2 text-stone-600 dark:text-stone-300">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: DIST_COLORS[idx % DIST_COLORS.length] }}
                    />
                    {item.name}
                  </span>
                  <span className="font-mono font-semibold text-stone-900 dark:text-white">
                    {formatCurrency(item.value)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Full Ledger Table Strip */}
          <div className="lg:col-span-8 obsidian-card overflow-hidden">
          <div className="p-5 border-b border-stone-200 dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#ea6a2a]" />
                Statement Ledger — {user?.name || "Customer"}
              </h3>
              <p className="text-xs text-stone-400">
                Complete audit trail for {activeAccount?.accountType} ({activeAccount?.accountNumber})
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => dispatch(setTransferModalOpen(true))}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] text-white text-xs font-semibold shadow-sm hover:brightness-110 transition-all"
              >
                + New Transfer
              </button>
              <Link
                href="/accounts"
                className="px-3.5 py-2 rounded-xl border border-stone-200 dark:border-white/[0.1] text-xs font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-white/[0.05]"
              >
                Export PDF/CSV
              </Link>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-stone-50 dark:bg-white/[0.02] border-b border-stone-200 dark:border-white/[0.06] text-stone-500 dark:text-stone-400 uppercase font-semibold">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Reference</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-white/[0.05]">
                {recentTransactions.map((txn) => {
                  const isDebit =
                    txn.type === "WITHDRAWAL" ||
                    (txn.type === "TRANSFER" && txn.senderAccountId === activeAccount?.id);

                  return (
                    <tr
                      key={txn.id}
                      className="hover:bg-stone-50/80 dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-3.5 px-4 font-medium text-stone-700 dark:text-stone-300 whitespace-nowrap">
                        {formatDate(txn.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-medium text-stone-900 dark:text-stone-100 select-all">
                        {txn.reference}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          {isDebit ? (
                            <ArrowUpRight className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          ) : (
                            <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          )}
                          {txn.type.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-stone-600 dark:text-stone-300 max-w-xs truncate">
                        {txn.description}
                      </td>
                      <td className="py-3.5 px-4 font-bold font-mono whitespace-nowrap">
                        <span className={isDebit ? "text-rose-500" : "text-emerald-500"}>
                          {isDebit ? "-" : "+"}
                          {formatCurrency(txn.amount)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={txn.status} size="sm" />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => dispatch(openReceiptModal(txn))}
                          title="View electronic receipt"
                          className="p-1.5 rounded-lg text-[#ea6a2a] hover:bg-[#ea6a2a]/10 transition-colors"
                        >
                          <Receipt className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {!isTxnLoading && recentTransactions.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-stone-400">
                      No transactions recorded for this account.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
