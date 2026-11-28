"use client";

import React, { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setIsRepaymentModalOpen } from "@/store/slices/loanSlice";
import { useRepayLoanInstallmentMutation } from "@/store/api/apiSlice";
import { formatCurrency, formatDate } from "@/lib/utils";
import { X, ShieldCheck, AlertCircle, Loader2, CheckCircle2 } from "lucide-react";

export function LoanRepayModal() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.loan.isRepaymentModalOpen);
  const selectedLoan = useAppSelector((state) => state.loan.selectedLoan);
  const accounts = useAppSelector((state) => state.account.accounts);
  const selectedAccountId = useAppSelector((state) => state.account.selectedAccountId);

  const [repayInstallment, { isLoading }] = useRepayLoanInstallmentMutation();

  const [debitAccountId, setDebitAccountId] = useState(selectedAccountId || "");
  const [selectedRepaymentId, setSelectedRepaymentId] = useState("");
  const [pin, setPin] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  if (!isOpen || !selectedLoan) return null;

  const pendingRepayments = (selectedLoan.repayments || []).filter((r) => r.status !== "PAID");
  const targetRepayment =
    pendingRepayments.find((r) => r.id === selectedRepaymentId) || pendingRepayments[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!targetRepayment) {
      setErrorMsg("No pending installments found for this loan.");
      return;
    }

    if (!pin) {
      setErrorMsg("Transaction PIN is required.");
      return;
    }

    try {
      const res = await repayInstallment({
        loanId: selectedLoan.id,
        repaymentId: targetRepayment.id,
        accountId: debitAccountId || accounts[0]?.id,
        amount: targetRepayment.amount,
        transactionPin: pin,
      }).unwrap();

      if (res.success) {
        setSuccessMsg(
          `Installment #${targetRepayment.installmentNumber} of ${formatCurrency(
            targetRepayment.amount
          )} paid successfully!`
        );
        setTimeout(() => {
          dispatch(setIsRepaymentModalOpen(false));
          setSuccessMsg("");
          setPin("");
        }, 1800);
      }
    } catch (err: any) {
      setErrorMsg(err.data?.error || "Repayment failed. Please check your balance and PIN.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#131110] border border-stone-200 dark:border-white/[0.1] rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-stone-200 dark:border-white/[0.07]">
          <div>
            <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">
              Pay Loan Installment
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              Loan Reference: {selectedLoan.reference} ({selectedLoan.loanType})
            </p>
          </div>
          <button
            onClick={() => dispatch(setIsRepaymentModalOpen(false))}
            className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-white/[0.06]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 flex items-start gap-2 text-rose-700 dark:text-rose-400 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-400 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Target Installment */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1.5">
              Select Installment
            </label>
            <select
              value={targetRepayment?.id || ""}
              onChange={(e) => setSelectedRepaymentId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
            >
              {pendingRepayments.map((rep) => (
                <option key={rep.id} value={rep.id}>
                  Installment #{rep.installmentNumber} — Due: {formatDate(rep.dueDate)} (
                  {formatCurrency(rep.amount)})
                </option>
              ))}
            </select>
          </div>

          {/* Debit Bank Account */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1.5">
              Debit From Account
            </label>
            <select
              value={debitAccountId}
              onChange={(e) => setDebitAccountId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.accountType} ({acc.accountNumber}) - Balance: {formatCurrency(acc.balance)}
                </option>
              ))}
            </select>
          </div>

          {/* Amount Display */}
          {targetRepayment && (
            <div className="p-4 rounded-2xl bg-stone-50 dark:bg-[#1c1815] border border-stone-200 dark:border-white/[0.08] flex justify-between items-center">
              <div>
                <span className="text-xs text-stone-500 dark:text-stone-400 block">Total Repayment Amount</span>
                <span className="text-2xl font-bold text-stone-900 dark:text-stone-100 font-mono">
                  {formatCurrency(targetRepayment.amount)}
                </span>
              </div>
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#ea6a2a]/15 text-[#ea6a2a] border border-[#ea6a2a]/30">
                Installment #{targetRepayment.installmentNumber}
              </span>
            </div>
          )}

          {/* Transaction PIN */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1.5 flex items-center justify-between">
              <span>Security PIN (4-Digits)</span>
              <span className="text-[11px] text-[#ea6a2a] font-normal">
                Demo default: 1234
              </span>
            </label>
            <input
              type="password"
              maxLength={4}
              placeholder="••••"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm font-mono tracking-widest text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a] text-center"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading || !targetRepayment}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 disabled:opacity-50 text-white font-semibold text-sm transition-all shadow-lg shadow-[#ea6a2a]/25 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing Payment...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  Authorize & Pay Installment
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
