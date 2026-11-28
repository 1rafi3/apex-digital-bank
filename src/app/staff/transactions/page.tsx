"use client";

import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useAppDispatch } from "@/store/hooks";
import {
  useGetTransactionsQuery,
  useFlagTransactionMutation,
} from "@/store/api/apiSlice";
import { openReceiptModal } from "@/store/slices/transactionSlice";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/common/StatusBadge";
import {
  Search,
  ShieldAlert,
  Receipt,
  X,
  Loader2,
  CheckCircle2,
} from "lucide-react";

export default function StaffTransactionsPage() {
  const dispatch = useAppDispatch();

  const [search, setSearch] = useState("");
  const [type, setType] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [isSuspiciousOnly, setIsSuspiciousOnly] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);

  // Flag Modal State
  const [flagModalTxn, setFlagModalTxn] = useState<any | null>(null);
  const [flagReason, setFlagReason] = useState("");
  const [flagMsg, setFlagMsg] = useState("");

  const { data, isLoading } = useGetTransactionsQuery({
    search: search || undefined,
    type: type !== "ALL" ? type : undefined,
    status: status !== "ALL" ? status : undefined,
    isSuspicious: isSuspiciousOnly ? true : undefined,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    page,
    limit: 15,
  });

  const [flagMutation, { isLoading: isFlagging }] = useFlagTransactionMutation();

  const transactions = data?.transactions || [];
  const totalPages = data?.totalPages || 1;

  const handleFlagSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!flagModalTxn || !flagReason.trim()) return;

    try {
      const res = await flagMutation({
        id: flagModalTxn.id,
        reason: flagReason.trim(),
      }).unwrap();

      if (res.success) {
        setFlagMsg("Transaction flagged as suspicious and escalated for Admin review!");
        setTimeout(() => {
          setFlagModalTxn(null);
          setFlagReason("");
          setFlagMsg("");
        }, 1500);
      }
    } catch {
      //
    }
  };

  return (
    <DashboardLayout allowedRoles={["STAFF", "ADMIN"]}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
              Transaction Management & Fraud Review
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Search by reference ID, apply multi-criteria filtering, and flag suspicious financial movements
            </p>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="p-4 bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] rounded-2xl shadow-sm space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search transaction ID, reference, description, account number..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-200 dark:border-white/[0.1] rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
              />
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-200 dark:border-white/[0.1] rounded-xl text-xs"
              >
                <option value="ALL">All Types</option>
                <option value="TRANSFER">Transfer</option>
                <option value="DEPOSIT">Deposit</option>
                <option value="WITHDRAWAL">Withdrawal</option>
                <option value="LOAN_DISBURSEMENT">Loan Disbursement</option>
                <option value="LOAN_REPAYMENT">Loan Repayment</option>
              </select>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-200 dark:border-white/[0.1] rounded-xl text-xs"
              >
                <option value="ALL">All Statuses</option>
                <option value="COMPLETED">Completed</option>
                <option value="PENDING">Pending</option>
                <option value="FAILED">Failed</option>
                <option value="REVERSED">Reversed</option>
              </select>

              <button
                type="button"
                onClick={() => setIsSuspiciousOnly(!isSuspiciousOnly)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  isSuspiciousOnly
                    ? "bg-rose-600 text-white shadow-sm"
                    : "bg-slate-100 dark:bg-[#1c1815] text-slate-600 dark:text-slate-400"
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                Suspicious Only
              </button>
            </div>
          </div>

          {/* Date range filters */}
          <div className="flex items-center gap-3 pt-2 border-t border-slate-100 dark:border-white/[0.08]/80 text-xs">
            <span className="text-slate-400 text-[11px] uppercase font-semibold">Date Range:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-2.5 py-1 bg-slate-50 dark:bg-[#1c1815] border border-slate-200 dark:border-white/[0.1] rounded-lg text-xs"
            />
            <span className="text-slate-400">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-2.5 py-1 bg-slate-50 dark:bg-[#1c1815] border border-slate-200 dark:border-white/[0.1] rounded-lg text-xs"
            />
            {(startDate || endDate || search || type !== "ALL" || status !== "ALL" || isSuspiciousOnly) && (
              <button
                onClick={() => {
                  setSearch("");
                  setType("ALL");
                  setStatus("ALL");
                  setIsSuspiciousOnly(false);
                  setStartDate("");
                  setEndDate("");
                }}
                className="text-[11px] text-[#ea6a2a] hover:underline ml-auto"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Modal: Flag Suspicious Transaction */}
        {flagModalTxn && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] rounded-2xl p-6 max-w-md w-full shadow-2xl">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                  <ShieldAlert className="w-5 h-5" />
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Flag Suspicious Transaction
                  </h3>
                </div>
                <button
                  onClick={() => setFlagModalTxn(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {flagMsg && (
                <div className="p-3 mb-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{flagMsg}</span>
                </div>
              )}

              <form onSubmit={handleFlagSubmit} className="space-y-4">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#1c1815] text-xs space-y-1">
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-400">Ref:</span>
                    <strong className="text-slate-900 dark:text-slate-100">{flagModalTxn.reference}</strong>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-400">Amount:</span>
                    <strong className="text-slate-900 dark:text-slate-100">{formatCurrency(flagModalTxn.amount)}</strong>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">
                    Internal Flagging Reason / Compliance Note
                  </label>
                  <textarea
                    rows={3}
                    placeholder="e.g. Rapid successive fund transfers, unusual geographic IP shift, or customer fraud report."
                    value={flagReason}
                    onChange={(e) => setFlagReason(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-xs resize-none"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={isFlagging}
                    className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-medium text-xs shadow-sm flex items-center justify-center gap-1.5"
                  >
                    {isFlagging ? <Loader2 className="w-4 h-4 animate-spin" /> : "Escalate to Admin"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFlagModalTxn(null)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-white/[0.1] text-slate-700 dark:text-slate-300 text-xs font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Transactions Table */}
        <div className="rounded-3xl bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 uppercase font-semibold">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Reference</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Sender / Receiver</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Fraud Review</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      Loading transactions...
                    </td>
                  </tr>
                ) : transactions.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      No matching transactions found.
                    </td>
                  </tr>
                ) : (
                  transactions.map((t) => (
                    <tr
                      key={t.id}
                      className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                        t.isSuspicious ? "bg-rose-50/30 dark:bg-rose-950/20" : ""
                      }`}
                    >
                      <td className="py-3.5 px-4 font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {formatDate(t.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-medium text-slate-900 dark:text-slate-100 select-all">
                        {t.reference}
                      </td>
                      <td className="py-3.5 px-4 font-medium">
                        {t.type.replace(/_/g, " ")}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 max-w-xs truncate">
                        {t.senderAccount ? t.senderAccount.accountNumber : "External"} →{" "}
                        {t.receiverAccount ? t.receiverAccount.accountNumber : "External"}
                      </td>
                      <td className="py-3.5 px-4 font-bold font-mono">
                        {formatCurrency(t.amount)}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={t.status} size="sm" />
                      </td>
                      <td className="py-3.5 px-4">
                        {t.isSuspicious ? (
                          <span
                            title={t.suspiciousReason || "Flagged"}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400 bg-rose-100 dark:bg-rose-950 px-2 py-0.5 rounded-full"
                          >
                            <ShieldAlert className="w-3 h-3" /> Flagged
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">Clean</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => dispatch(openReceiptModal(t))}
                          title="Generate Receipt"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#ea6a2a] hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Receipt className="w-4 h-4" />
                        </button>
                        {!t.isSuspicious && (
                          <button
                            onClick={() => {
                              setFlagModalTxn(t);
                              setFlagReason("");
                              setFlagMsg("");
                            }}
                            title="Flag as Suspicious"
                            className="px-2 py-1 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-[11px] font-semibold flex items-center gap-1"
                          >
                            <ShieldAlert className="w-3.5 h-3.5" /> Flag
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="p-4 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between text-xs text-slate-500">
            <span>Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="px-3 py-1 rounded-lg border border-slate-200 dark:border-white/[0.1] disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="px-3 py-1 rounded-lg border border-slate-200 dark:border-white/[0.1] disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
