"use client";

import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useGetDepositWithdrawalRequestsQuery,
  useReviewDepositWithdrawalRequestMutation,
} from "@/store/api/apiSlice";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/common/StatusBadge";
import {
  CheckCircle2,
  XCircle,
  X,
  Loader2,
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
} from "lucide-react";

export default function StaffRequestsPage() {
  const [filterType, setFilterType] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("PENDING");
  const [selectedReq, setSelectedReq] = useState<any | null>(null);
  const [reviewNotes, setReviewNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const { data, isLoading } = useGetDepositWithdrawalRequestsQuery({
    type: filterType !== "ALL" ? filterType : undefined,
    status: filterStatus !== "ALL" ? filterStatus : undefined,
  });

  const [reviewMutation, { isLoading: isReviewing }] =
    useReviewDepositWithdrawalRequestMutation();

  const requests = data?.requests || [];

  const handleReview = async (status: "APPROVED" | "REJECTED") => {
    if (!selectedReq) return;
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await reviewMutation({
        id: selectedReq.id,
        status,
        reviewerNotes: reviewNotes.trim() || undefined,
      }).unwrap();

      if (res.success) {
        setSuccessMsg(`Request marked as ${status} successfully!`);
        setTimeout(() => {
          setSelectedReq(null);
          setReviewNotes("");
          setSuccessMsg("");
        }, 1500);
      }
    } catch (err: any) {
      setErrorMsg(err.data?.error || `Failed to ${status.toLowerCase()} request.`);
    }
  };

  return (
    <DashboardLayout allowedRoles={["STAFF", "ADMIN"]}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Deposit & Withdrawal Approval Center
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Review customer counter deposit and cash withdrawal clearance requests
          </p>
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-3 p-4 bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] rounded-2xl shadow-sm">
          <div>
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
              Filter by Status
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-xs"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">Pending Review (Action Required)</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
              Filter by Type
            </label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-xs"
            >
              <option value="ALL">All Types</option>
              <option value="DEPOSIT">Deposits Only</option>
              <option value="WITHDRAWAL">Withdrawals Only</option>
            </select>
          </div>
        </div>

        {/* Review Modal */}
        {selectedReq && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] rounded-2xl p-6 max-w-md w-full shadow-2xl">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Review {selectedReq.type} Request
                </h3>
                <button
                  onClick={() => setSelectedReq(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {errorMsg && (
                <div className="p-3 mb-3 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <span>{errorMsg}</span>
                </div>
              )}
              {successMsg && (
                <div className="p-3 mb-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{successMsg}</span>
                </div>
              )}

              <div className="space-y-3 text-xs mb-4">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#1c1815] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Customer:</span>
                    <strong className="text-slate-900 dark:text-slate-100">{selectedReq.account?.user?.name}</strong>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-400">Account:</span>
                    <span className="text-slate-900 dark:text-slate-100">{selectedReq.account?.accountNumber}</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-400">Current Balance:</span>
                    <span className="text-[#ea6a2a] font-bold">{formatCurrency(selectedReq.account?.balance || 0)}</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-400">Requested Amount:</span>
                    <strong className="text-slate-900 dark:text-slate-100 text-sm">{formatCurrency(selectedReq.amount)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Description:</span>
                    <span className="text-slate-700 dark:text-slate-300 max-w-xs text-right">{selectedReq.description}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">
                    Internal Staff Review Note
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Identity verified in branch or check scanned successfully."
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-xs resize-none"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={isReviewing}
                  onClick={() => handleReview("APPROVED")}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {isReviewing ? <Loader2 className="w-4 h-4 animate-spin" /> : <><CheckCircle2 className="w-4 h-4" /> Approve & Execute</>}
                </button>
                <button
                  type="button"
                  disabled={isReviewing}
                  onClick={() => handleReview("REJECTED")}
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-medium text-xs shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <XCircle className="w-4 h-4" /> Reject
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Requests Table */}
        <div className="rounded-3xl bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 uppercase font-semibold">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Account</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      Loading requests...
                    </td>
                  </tr>
                ) : requests.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      No matching requests found.
                    </td>
                  </tr>
                ) : (
                  requests.map((r) => (
                    <tr
                      key={r.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {formatDate(r.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-slate-100">
                        {r.account?.user?.name || "Customer"}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-400">
                        {r.account?.accountNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          {r.type === "DEPOSIT" ? (
                            <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <ArrowUpRight className="w-3.5 h-3.5 text-blue-500" />
                          )}
                          {r.type}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold font-mono">
                        {formatCurrency(r.amount)}
                      </td>
                      <td className="py-3.5 px-4 max-w-xs truncate text-slate-600 dark:text-slate-400">
                        {r.description}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={r.status} size="sm" />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {r.status === "PENDING" && (
                          <button
                            onClick={() => {
                              setSelectedReq(r);
                              setReviewNotes("");
                              setErrorMsg("");
                              setSuccessMsg("");
                            }}
                            className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white font-medium text-[11px] transition-colors"
                          >
                            Review & Decide
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
