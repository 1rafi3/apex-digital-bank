"use client";

import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useAppDispatch } from "@/store/hooks";
import { useGetLoansQuery } from "@/store/api/apiSlice";
import {
  setIsApplyModalOpen,
  setSelectedLoan,
  setIsRepaymentModalOpen,
} from "@/store/slices/loanSlice";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/common/StatusBadge";
import {
  BadgeDollarSign,
  PlusCircle,
  CreditCard,
} from "lucide-react";

export default function LoansPage() {
  const dispatch = useAppDispatch();
  const { data, isLoading } = useGetLoansQuery();

  const loans = data?.loans || [];
  const [activeLoanId, setActiveLoanId] = useState<string | null>(null);

  const selectedLoan =
    loans.find((l) => l.id === activeLoanId) || loans.find((l) => l.status === "ACTIVE") || loans[0];

  const handlePayInstallment = (loan: any) => {
    dispatch(setSelectedLoan(loan));
    dispatch(setIsRepaymentModalOpen(true));
  };

  return (
    <DashboardLayout allowedRoles={["CUSTOMER"]}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
              Customer Loan Center
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Apply for loans, view automated repayment schedules, and make installment payments
            </p>
          </div>

          <button
            onClick={() => dispatch(setIsApplyModalOpen(true))}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white font-medium text-xs shadow-sm transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            Apply for New Loan
          </button>
        </div>

        {/* Loan Selection Cards */}
        {loans.length === 0 && !isLoading ? (
          <div className="p-12 text-center rounded-3xl bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08]">
            <BadgeDollarSign className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
              No Active Loans or Applications
            </h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              You currently have no active loans. Apply today with instant credit estimation and competitive interest rates.
            </p>
            <button
              onClick={() => dispatch(setIsApplyModalOpen(true))}
              className="mt-4 px-4 py-2 bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white rounded-xl text-xs font-semibold"
            >
              Start Loan Application
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {loans.map((loan) => {
              const isSelected = selectedLoan?.id === loan.id;
              return (
                <div
                  key={loan.id}
                  onClick={() => setActiveLoanId(loan.id)}
                  className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? "bg-white dark:bg-[#131110] border-[#ea6a2a] ring-2 ring-[#ea6a2a]/20 shadow-md"
                      : "bg-white dark:bg-[#131110] border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold font-mono text-[#ea6a2a] uppercase">
                      {loan.loanType} LOAN
                    </span>
                    <StatusBadge status={loan.status} size="sm" />
                  </div>

                  <div className="text-2xl font-black font-mono text-slate-900 dark:text-slate-100">
                    {formatCurrency(loan.approvedAmount || loan.requestedAmount)}
                  </div>
                  <div className="text-xs text-slate-400 font-mono mt-0.5">
                    Ref: {loan.reference}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/[0.08] flex items-center justify-between text-[11px] text-slate-500">
                    <span>{loan.durationMonths} Months ({loan.interestRate}% APR)</span>
                    {loan.remainingBalance !== null && loan.remainingBalance !== undefined && (
                      <span className="font-semibold text-rose-500">
                        Bal: {formatCurrency(loan.remainingBalance)}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Selected Loan Deep Dive & Repayments Table */}
        {selectedLoan && (
          <div className="space-y-6">
            {/* Summary Banner */}
            <div className="p-6 rounded-3xl bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] shadow-sm grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <span className="text-[11px] uppercase font-semibold text-slate-400 block">
                  Disbursed Amount
                </span>
                <span className="text-xl font-bold font-mono text-slate-900 dark:text-slate-100 mt-1 block">
                  {formatCurrency(selectedLoan.approvedAmount || selectedLoan.requestedAmount)}
                </span>
                <span className="text-[10px] text-slate-400">Account: {selectedLoan.account?.accountNumber}</span>
              </div>

              <div>
                <span className="text-[11px] uppercase font-semibold text-slate-400 block">
                  Remaining Balance
                </span>
                <span className="text-xl font-bold font-mono text-rose-600 dark:text-rose-400 mt-1 block">
                  {formatCurrency(selectedLoan.remainingBalance || 0)}
                </span>
                <span className="text-[10px] text-slate-400">Principal + interest balance</span>
              </div>

              <div>
                <span className="text-[11px] uppercase font-semibold text-slate-400 block">
                  Monthly Installment (EMI)
                </span>
                <span className="text-xl font-bold font-mono text-[#ea6a2a] mt-1 block">
                  {formatCurrency(selectedLoan.monthlyInstallment || 0)}
                </span>
                <span className="text-[10px] text-slate-400">Due every 30 days</span>
              </div>

              <div className="flex flex-col justify-center">
                {selectedLoan.status === "ACTIVE" ? (
                  <button
                    onClick={() => handlePayInstallment(selectedLoan)}
                    className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white font-medium text-xs shadow-md transition-colors flex items-center justify-center gap-1.5"
                  >
                    <CreditCard className="w-4 h-4" />
                    Pay Next Installment
                  </button>
                ) : (
                  <div className="text-center py-2 px-3 rounded-xl bg-slate-100 dark:bg-[#1c1815] text-xs text-slate-500 font-medium">
                    Status: {selectedLoan.status}
                  </div>
                )}
              </div>
            </div>

            {/* Repayment Schedule */}
            <div className="rounded-3xl bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-200 dark:border-white/[0.08] flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Repayment Schedule & Payment Ledger
                  </h3>
                  <p className="text-xs text-slate-400">
                    Detailed breakdown of each monthly installment
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 uppercase font-semibold">
                      <th className="py-3 px-4">#</th>
                      <th className="py-3 px-4">Due Date</th>
                      <th className="py-3 px-4">Installment Amount</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Paid Date</th>
                      <th className="py-3 px-4">Transaction Ref</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                    {(!selectedLoan.repayments || selectedLoan.repayments.length === 0) ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-slate-400">
                          {selectedLoan.status === "PENDING" || selectedLoan.status === "UNDER_REVIEW"
                            ? "Repayment schedule will be generated automatically upon Admin approval."
                            : "No repayment records found."}
                        </td>
                      </tr>
                    ) : (
                      selectedLoan.repayments.map((rep) => (
                        <tr
                          key={rep.id}
                          className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="py-3.5 px-4 font-mono font-bold text-slate-700 dark:text-slate-300">
                            #{rep.installmentNumber}
                          </td>
                          <td className="py-3.5 px-4 font-medium text-slate-700 dark:text-slate-300">
                            {formatDate(rep.dueDate).split(",")[0]}
                          </td>
                          <td className="py-3.5 px-4 font-bold font-mono text-slate-900 dark:text-slate-100">
                            {formatCurrency(rep.amount)}
                          </td>
                          <td className="py-3.5 px-4">
                            <StatusBadge status={rep.status} size="sm" />
                          </td>
                          <td className="py-3.5 px-4 text-slate-500">
                            {rep.paidDate ? formatDate(rep.paidDate) : "—"}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-slate-500">
                            {rep.transactionReference || "—"}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            {rep.status !== "PAID" && selectedLoan.status === "ACTIVE" && (
                              <button
                                onClick={() => handlePayInstallment(selectedLoan)}
                                className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white font-medium text-[11px] transition-colors"
                              >
                                Pay Now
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
        )}
      </div>
    </DashboardLayout>
  );
}
