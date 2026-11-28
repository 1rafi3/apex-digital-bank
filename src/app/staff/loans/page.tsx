"use client";

import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetLoansQuery, useReviewLoanMutation } from "@/store/api/apiSlice";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/common/StatusBadge";
import {
  ArrowRight,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

export default function StaffLoansPage() {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedLoan, setSelectedLoan] = useState<any | null>(null);
  const [internalNotes, setInternalNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const { data, isLoading } = useGetLoansQuery({
    status: statusFilter !== "ALL" ? statusFilter : undefined,
  });

  const [reviewLoanMutation, { isLoading: isSubmitting }] = useReviewLoanMutation();

  const loans = data?.loans || [];

  const handleForwardToAdmin = async () => {
    if (!selectedLoan) return;
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await reviewLoanMutation({
        id: selectedLoan.id,
        action: "FORWARD",
        notes: internalNotes.trim() || "Documents reviewed by staff and recommended for approval.",
      }).unwrap();

      if (res.success) {
        setSuccessMsg("Loan application forwarded to Bank Administrator for final credit decision!");
        setTimeout(() => {
          setSelectedLoan(null);
          setInternalNotes("");
          setSuccessMsg("");
        }, 1600);
      }
    } catch (err: any) {
      setErrorMsg(err.data?.error || "Failed to forward loan.");
    }
  };

  const handleSaveNotesOnly = async () => {
    if (!selectedLoan) return;
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await reviewLoanMutation({
        id: selectedLoan.id,
        action: "UPDATE_NOTES",
        notes: internalNotes.trim(),
      }).unwrap();

      if (res.success) {
        setSuccessMsg("Internal review notes updated successfully.");
        setTimeout(() => {
          setSelectedLoan(null);
          setInternalNotes("");
          setSuccessMsg("");
        }, 1400);
      }
    } catch (err: any) {
      setErrorMsg(err.data?.error || "Failed to update notes.");
    }
  };

  return (
    <DashboardLayout allowedRoles={["STAFF", "ADMIN"]}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
              Loan Application Assistance
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Verify customer income, review financial documents, append internal notes, and escalate to Admin
            </p>
          </div>

          <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 rounded-xl text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Policy: Final approval & fund disbursement is strictly restricted to Bank Administrators.</span>
          </div>
        </div>

        {/* Filter bar */}
        <div className="p-4 bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] rounded-2xl shadow-sm flex items-center gap-3">
          <label className="text-[10px] uppercase font-bold text-slate-400">
            Filter by Status:
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-xs"
          >
            <option value="ALL">All Applications</option>
            <option value="PENDING">Pending Initial Review</option>
            <option value="UNDER_REVIEW">Under Review (Forwarded to Admin)</option>
            <option value="APPROVED">Approved & Disbursed</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        {/* Modal: Review & Forward */}
        {selectedLoan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] rounded-2xl p-6 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Loan Assistance & Verification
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
                    <span className="text-slate-400">Employment Status:</span>
                    <span className="text-slate-900 dark:text-slate-100 font-medium">{selectedLoan.employmentStatus}</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-400">Requested Amount:</span>
                    <strong className="text-slate-900 dark:text-slate-100 text-sm">{formatCurrency(selectedLoan.requestedAmount)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Duration:</span>
                    <span className="text-slate-900 dark:text-slate-100">{selectedLoan.durationMonths} Months ({selectedLoan.interestRate}% APR)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Purpose:</span>
                    <span className="text-slate-700 dark:text-slate-300 max-w-xs text-right">{selectedLoan.purpose}</span>
                  </div>
                </div>

                {selectedLoan.internalNotes && (
                  <div className="p-3 rounded-xl bg-slate-100 dark:bg-white/[0.03] text-slate-700 dark:text-slate-300">
                    <span className="font-semibold text-slate-500 block mb-1">Previous Notes:</span>
                    <p className="whitespace-pre-line text-[11px] font-mono leading-relaxed">{selectedLoan.internalNotes}</p>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">
                    Add Staff Verification Notes
                  </label>
                  <textarea
                    rows={3}
                    placeholder="e.g. Verified payslips for past 3 months. Debt-to-income ratio at 22%. Recommend approval."
                    value={internalNotes}
                    onChange={(e) => setInternalNotes(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-xs resize-none"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleForwardToAdmin}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white font-medium text-xs shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><ArrowRight className="w-4 h-4" /> Forward to Admin</>}
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSaveNotesOnly}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-white/[0.1] text-slate-700 dark:text-slate-300 hover:bg-slate-100 text-xs font-medium"
                >
                  Save Notes Only
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loans Table */}
        <div className="rounded-3xl bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 uppercase font-semibold">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Reference</th>
                  <th className="py-3 px-4">Applicant</th>
                  <th className="py-3 px-4">Loan Type</th>
                  <th className="py-3 px-4">Requested</th>
                  <th className="py-3 px-4">Income</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      Loading loan applications...
                    </td>
                  </tr>
                ) : loans.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      No loan applications found matching criteria.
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
                        {formatCurrency(loan.requestedAmount)}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-400">
                        {formatCurrency(loan.monthlyIncome)}/mo
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={loan.status} size="sm" />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => {
                            setSelectedLoan(loan);
                            setInternalNotes("");
                            setErrorMsg("");
                            setSuccessMsg("");
                          }}
                          className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white font-medium text-[11px] transition-colors"
                        >
                          Review & Notes
                        </button>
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
