"use client";

import React from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useAppSelector } from "@/store/hooks";
import {
  useGetDepositWithdrawalRequestsQuery,
  useGetLoansQuery,
  useGetTransactionsQuery,
  useGetCustomersQuery,
} from "@/store/api/apiSlice";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  UserPlus,
  HandCoins,
  BadgeDollarSign,
  ShieldAlert,
  ArrowRight,
  Users,
  Sparkles,
} from "lucide-react";

export default function StaffDashboardPage() {
  const user = useAppSelector((state) => state.auth.user);

  const { data: requestsData } = useGetDepositWithdrawalRequestsQuery({ status: "PENDING" });
  const { data: loansData } = useGetLoansQuery({ status: "PENDING" });
  const { data: suspiciousData } = useGetTransactionsQuery({ isSuspicious: true, limit: 5 });
  const { data: customersData } = useGetCustomersQuery({ limit: 5 } as any);

  const pendingRequests = requestsData?.requests || [];
  const pendingLoans = loansData?.loans || [];
  const suspiciousTxns = suspiciousData?.transactions || [];
  const customers = customersData?.customers || [];

  return (
    <DashboardLayout allowedRoles={["STAFF", "ADMIN"]}>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/30 uppercase">
              <Sparkles className="w-3 h-3" /> Staff Operations Portal
            </div>
            <h1 className="text-2xl font-extrabold text-stone-900 dark:text-white tracking-tight mt-1.5">
              Welcome back, {user?.name || "Bank Officer"}
            </h1>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Manage branch customer onboarding, review pending financial requests, and monitor transaction integrity
            </p>
          </div>

          <Link
            href="/staff/customers"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white font-semibold text-xs shadow-lg shadow-[#ea6a2a]/25 transition-all self-start sm:self-auto"
          >
            <UserPlus className="w-4 h-4" />
            Register New Customer
          </Link>
        </div>

        {/* Operational Task KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            href="/staff/requests"
            className="obsidian-card p-5 hover:border-[#ea6a2a]/50 transition-all group"
          >
            <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Pending Requests</span>
              <div className="p-2 rounded-xl bg-[#ea6a2a]/15 text-[#ea6a2a]">
                <HandCoins className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-black font-mono text-stone-900 dark:text-white">
              {pendingRequests.length}
            </div>
            <span className="text-xs text-[#ea6a2a] font-medium mt-1 flex items-center gap-1 group-hover:underline">
              Review deposits/withdrawals <ArrowRight className="w-3 h-3" />
            </span>
          </Link>

          <Link
            href="/staff/loans"
            className="obsidian-card p-5 hover:border-emerald-500/50 transition-all group"
          >
            <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Pending Loan Reviews</span>
              <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-500">
                <BadgeDollarSign className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-black font-mono text-stone-900 dark:text-white">
              {pendingLoans.length}
            </div>
            <span className="text-xs text-emerald-500 font-medium mt-1 flex items-center gap-1 group-hover:underline">
              Add notes &amp; forward <ArrowRight className="w-3 h-3" />
            </span>
          </Link>

          <Link
            href="/staff/transactions"
            className="obsidian-card p-5 hover:border-rose-500/50 transition-all group"
          >
            <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Suspicious Transfers</span>
              <div className="p-2 rounded-xl bg-rose-500/15 text-rose-500">
                <ShieldAlert className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-black font-mono text-stone-900 dark:text-white">
              {suspiciousTxns.length}
            </div>
            <span className="text-xs text-rose-500 font-medium mt-1 flex items-center gap-1 group-hover:underline">
              View flagged ledger <ArrowRight className="w-3 h-3" />
            </span>
          </Link>

          <Link
            href="/staff/customers"
            className="obsidian-card p-5 hover:border-[#ea6a2a]/50 transition-all group"
          >
            <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Registered Customers</span>
              <div className="p-2 rounded-xl bg-stone-100 dark:bg-white/[0.06] text-stone-600 dark:text-stone-300">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-black font-mono text-stone-900 dark:text-white">
              {customers.length}
            </div>
            <span className="text-xs text-stone-400 font-medium mt-1 flex items-center gap-1 group-hover:underline">
              Customer directory &amp; KYC <ArrowRight className="w-3 h-3" />
            </span>
          </Link>
        </div>

        {/* Two Column Grid: Pending Requests & Flagged Suspicious Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="obsidian-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-stone-900 dark:text-white">
                  Pending Counter Requests
                </h3>
                <p className="text-xs text-stone-400">Requires branch verification</p>
              </div>
              <Link href="/staff/requests" className="text-xs font-semibold text-[#ea6a2a] hover:underline">
                View all
              </Link>
            </div>

            <div className="space-y-3">
              {pendingRequests.length === 0 ? (
                <div className="py-8 text-center text-xs text-stone-400">
                  No requests waiting for review.
                </div>
              ) : (
                pendingRequests.slice(0, 4).map((req) => (
                  <div
                    key={req.id}
                    className="p-3.5 rounded-2xl bg-stone-50 dark:bg-[#1a1714] border border-stone-200/70 dark:border-white/[0.06] flex items-center justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-stone-800 dark:text-stone-200">
                          {req.type}
                        </span>
                        <span className="text-xs font-mono font-bold text-stone-900 dark:text-white">
                          {formatCurrency(req.amount)}
                        </span>
                      </div>
                      <span className="text-[11px] text-stone-400 block mt-0.5">
                        {req.account?.user?.name} ({req.account?.accountNumber})
                      </span>
                    </div>

                    <Link
                      href="/staff/requests"
                      className="px-3.5 py-1.5 rounded-xl bg-[#ea6a2a] hover:brightness-110 text-white font-semibold text-xs transition-all"
                    >
                      Review
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="obsidian-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-stone-900 dark:text-white">
                  Suspicious Transaction Monitoring
                </h3>
                <p className="text-xs text-stone-400">Flagged by rule engine or staff</p>
              </div>
              <Link href="/staff/transactions" className="text-xs font-semibold text-[#ea6a2a] hover:underline">
                Audit log
              </Link>
            </div>

            <div className="space-y-3">
              {suspiciousTxns.length === 0 ? (
                <div className="py-8 text-center text-xs text-stone-400">
                  Zero suspicious transactions flagged.
                </div>
              ) : (
                suspiciousTxns.slice(0, 4).map((txn) => (
                  <div
                    key={txn.id}
                    className="p-3.5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400">
                        {txn.reference}
                      </span>
                      <span className="text-xs font-bold font-mono text-stone-900 dark:text-white">
                        {formatCurrency(txn.amount)}
                      </span>
                    </div>
                    <p className="text-[11px] text-rose-600 dark:text-rose-400 leading-snug">
                      Reason: {txn.suspiciousReason || "Flagged for velocity check"}
                    </p>
                    <span className="text-[10px] text-stone-400 block">
                      Flagged by: {txn.flaggedBy || "System"} • {formatDate(txn.createdAt)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
