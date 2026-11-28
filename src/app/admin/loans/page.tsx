"use client";

import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetLoansQuery, useReviewLoanMutation } from "@/store/api/apiSlice";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/common/StatusBadge";
import {
  CheckCircle2,
  XCircle,
  X,
  Loader2,
  AlertCircle,
} from "lucide-react";

export default function AdminLoansPage() {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedLoan, setSelectedLoan] = useState<any | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [customApprovedAmount, setCustomApprovedAmount] = useState("");
  const [customInterestRate, setCustomInterestRate] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const { data, isLoading } = useGetLoansQuery({
    status: statusFilter !== "ALL" ? statusFilter : undefined,
  });

  const [reviewLoanMutation, { isLoading: isReviewing }] = useReviewLoanMutation();

  const loans = data?.loans || [];

  const handleDecision = async (action: "APPROVE" | "REJECT") => {
    if (!selectedLoan) return;
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await reviewLoanMutation({
        id: selectedLoan.id,
        action,
        notes: adminNotes.trim() || undefined,
        approvedAmount: customApprovedAmount ? parseFloat(customApprovedAmount) : undefined,
        interestRate: customInterestRate ? parseFloat(customInterestRate) : undefined,
      }).unwrap();

      if (res.success) {
        setSuccessMsg(
          action === "APPROVE"
            ? `Loan approved! Repayment schedule created and ${formatCurrency(
                res.loan.approvedAmount || selectedLoan.requestedAmount
              )} disbursed to customer account!`
            : "Loan application rejected."
        );
        setTimeout(() => {
          setSelectedLoan(null);
          setAdminNotes("");
          setCustomApprovedAmount("");
          setCustomInterestRate("");
          setSuccessMsg("");
        }, 1800);
      }
    } catch (err: any) {
      setErrorMsg(err.data?.error || `Failed to ${action.toLowerCase()} loan.`);
    }
  };

  return (
    <DashboardLayout allowedRoles={["ADMIN"]}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
              Executive Loan Approval & Credit Decisioning
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Final credit adjudication, automatic amortization schedule generation, and ledger disbursement
            </p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="p-4 bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] rounded-2xl shadow-sm flex items-center gap-3">
          <label className="text-[10px] uppercase font-bold text-slate-400">
            Filter by Status:
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-xs"
          >
            <option value="ALL">All Loans</option>
            <option value="PENDING">Pending Initial Review</option>
            <option value="UNDER_REVIEW">Under Review (Staff Recommended)</option>
            <option value="ACTIVE">Active & Disbursed</option>
            <option value="COMPLETED">Completed / Fully Paid</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        {/* Adjudication Modal */}
        {selectedLoan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] rounded-2xl p-6 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Loan Credit Adjudication
                  </h3>
                  <p className="text-xs text-slate-400 font-mono">
                    Ref: {selectedLoan.reference} ({selectedLoan.loanType})
                  </p>
                </div>
                <button
                  onClick={() => setSelectedLoan(null)}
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
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#1c1815] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Applicant:</span>
                    <strong className="text-slate-900 dark:text-slate-100">{selectedLoan.user?.name}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Monthly Net Income:</span>
                    <strong className="font-mono text-emerald-600 dark:text-emerald-400">{formatCurrency(selectedLoan.monthlyIncome)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Employment:</span>
                    <span className="text-slate-900 dark:text-slate-100 font-medium">{selectedLoan.employmentStatus}</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-400">Disbursement Account:</span>
                    <span className="text-slate-900 dark:text-slate-100">{selectedLoan.account?.accountNumber}</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-400">Requested Principal:</span>
                    <strong className="text-slate-900 dark:text-slate-100 text-sm">{formatCurrency(selectedLoan.requestedAmount)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Duration:</span>
                    <span className="text-slate-900 dark:text-slate-100">{selectedLoan.durationMonths} Months</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Purpose:</span>
                    <span className="text-slate-700 dark:text-slate-300 max-w-xs text-right">{selectedLoan.purpose}</span>
                  </div>
                </div>

                {selectedLoan.internalNotes && (
                  <div className="p-3 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200 text-xs">
                    <span className="font-bold block mb-1">Internal Staff Audit Notes:</span>
                    <p className="whitespace-pre-line font-mono text-[11px] leading-relaxed">{selectedLoan.internalNotes}</p>
                  </div>
                )}

                {/* Custom approval adjustments */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block uppercase font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Approved Amount ($)
                    </label>
                    <input
                      type="number"
                      placeholder={selectedLoan.requestedAmount.toString()}
                      value={customApprovedAmount}
                      onChange={(e) => setCustomApprovedAmount(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl font-mono text-xs"
                    />
                  </div>

                  <div>
                    <label className="block uppercase font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Interest Rate (% APR)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder={selectedLoan.interestRate.toString()}
                      value={customInterestRate}
                      onChange={(e) => setCustomInterestRate(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl font-mono text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">
                    Executive Decision Note
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Approved with standard collateral or credit history verified."
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-xs resize-none"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={isReviewing}
                  onClick={() => handleDecision("APPROVE")}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {isReviewing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" /> Approve & Disburse Funds
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={isReviewing}
                  onClick={() => handleDecision("REJECT")}
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <XCircle className="w-4 h-4" /> Reject
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loan Applications Table */}
        <div className="rounded-3xl bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 uppercase font-semibold">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Reference</th>
                  <th className="py-3 px-4">Applicant</th>
                  <th className="py-3 px-4">Loan Type</th>
                  <th className="py-3 px-4">Requested / Approved</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Adjudication</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      Loading applications...
                    </td>
                  </tr>
                ) : loans.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      No loan records found.
                    </td>
                  </tr>
                ) : (
                  loans.map((loan) => (
                    <tr
                      key={loan.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {formatDate(loan.createdAt).split(",")[0]}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-medium text-slate-900 dark:text-slate-100 select-all">
                        {loan.reference}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-slate-100">
                        {loan.user?.name || "Customer"}
                      </td>
                      <td className="py-3.5 px-4 font-medium">
                        {loan.loanType}
                      </td>
                      <td className="py-3.5 px-4 font-bold font-mono">
                        {formatCurrency(loan.approvedAmount || loan.requestedAmount)}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">
                        {loan.durationMonths} Mo ({loan.interestRate}%)
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={loan.status} size="sm" />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {loan.status === "PENDING" || loan.status === "UNDER_REVIEW" ? (
                          <button
                            onClick={() => {
                              setSelectedLoan(loan);
                              setAdminNotes("");
                              setCustomApprovedAmount(loan.requestedAmount.toString());
                              setCustomInterestRate(loan.interestRate.toString());
                              setErrorMsg("");
                              setSuccessMsg("");
                            }}
                            className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white font-medium text-[11px] transition-colors shadow-sm"
                          >
                            Adjudicate
                          </button>
                        ) : (
                          <span className="text-slate-400 font-mono text-[11px]">Decided</span>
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
