"use client";

import React, { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setIsApplyModalOpen, updateCalculator } from "@/store/slices/loanSlice";
import { useApplyLoanMutation } from "@/store/api/apiSlice";
import { formatCurrency } from "@/lib/utils";
import { X, Calculator, ShieldCheck, AlertCircle, Loader2 } from "lucide-react";

export function LoanApplyModal() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.loan.isApplyModalOpen);
  const calculator = useAppSelector((state) => state.loan.calculator);
  const accounts = useAppSelector((state) => state.account.accounts);
  const selectedAccountId = useAppSelector((state) => state.account.selectedAccountId);

  const [applyLoan, { isLoading }] = useApplyLoanMutation();

  const [accountId, setAccountId] = useState(selectedAccountId || "");
  const [loanType, setLoanType] = useState("PERSONAL");
  const [amount, setAmount] = useState(calculator.requestedAmount.toString());
  const [duration, setDuration] = useState(calculator.durationMonths.toString());
  const [monthlyIncome, setMonthlyIncome] = useState("6500");
  const [employmentStatus, setEmploymentStatus] = useState("Full-Time Employed");
  const [purpose, setPurpose] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  if (!isOpen) return null;

  const handleAmountChange = (val: string) => {
    setAmount(val);
    const num = parseFloat(val) || 0;
    dispatch(updateCalculator({ requestedAmount: num }));
  };

  const handleDurationChange = (val: string) => {
    setDuration(val);
    const num = parseInt(val) || 12;
    dispatch(updateCalculator({ durationMonths: num }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const numAmount = parseFloat(amount);
    const numDuration = parseInt(duration);
    const numIncome = parseFloat(monthlyIncome);

    if (!numAmount || numAmount <= 0 || !numDuration || !numIncome || !purpose.trim()) {
      setErrorMsg("Please complete all fields with valid information.");
      return;
    }

    try {
      const res = await applyLoan({
        accountId: accountId || accounts[0]?.id,
        loanType,
        requestedAmount: numAmount,
        durationMonths: numDuration,
        monthlyIncome: numIncome,
        employmentStatus,
        purpose: purpose.trim(),
      }).unwrap();

      if (res.success) {
        setSuccessMsg(
          `Application ${res.loan.reference} submitted successfully! It is currently under credit review.`
        );
        setTimeout(() => {
          dispatch(setIsApplyModalOpen(false));
          setSuccessMsg("");
          setPurpose("");
        }, 1800);
      }
    } catch (err: any) {
      setErrorMsg(err.data?.error || "Failed to submit loan application.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#131110] border border-stone-200 dark:border-white/[0.1] rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-stone-200 dark:border-white/[0.07] shrink-0">
          <div>
            <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-[#ea6a2a]" />
              Apply for a Digital Bank Loan
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              Competitive annual interest rates with instant credit decisioning
            </p>
          </div>
          <button
            onClick={() => dispatch(setIsApplyModalOpen(false))}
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
          <div className="mx-6 mt-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-400 text-xs font-medium">
            {successMsg}
          </div>
        )}

        {/* Scrollable Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {/* Live Loan Calculation Summary Banner */}
          <div className="p-4 rounded-2xl bg-stone-50 dark:bg-[#1c1815] border border-stone-200/80 dark:border-white/[0.08] grid grid-cols-3 gap-3 text-center">
            <div>
              <span className="text-[11px] text-stone-500 dark:text-stone-400 uppercase font-medium block">
                Estimated Monthly EMI
              </span>
              <span className="text-xl font-bold text-[#ea6a2a] font-mono">
                {formatCurrency(calculator.estimatedMonthlyPayment)}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-stone-500 dark:text-stone-400 uppercase font-medium block">
                Total Interest
              </span>
              <span className="text-lg font-semibold text-stone-800 dark:text-stone-200 font-mono">
                {formatCurrency(calculator.totalInterest)}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-stone-500 dark:text-stone-400 uppercase font-medium block">
                Annual Rate (APR)
              </span>
              <span className="text-lg font-semibold text-emerald-500 font-mono">
                {calculator.interestRate}%
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Loan Type */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1.5">
                Loan Type
              </label>
              <select
                value={loanType}
                onChange={(e) => setLoanType(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
              >
                <option value="PERSONAL">Personal Loan (8.5% APR)</option>
                <option value="HOME">Home Mortgage / Renovation (6.2% APR)</option>
                <option value="BUSINESS">Business Expansion (7.9% APR)</option>
                <option value="EDUCATION">Education / Tuition (5.5% APR)</option>
                <option value="VEHICLE">Vehicle Loan (6.8% APR)</option>
              </select>
            </div>

            {/* Disbursement Account */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1.5">
                Disbursement Account
              </label>
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.accountType} ({acc.accountNumber})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Amount & Duration with range slider */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase">
                  Requested Amount ($ USD)
                </label>
                <span className="text-sm font-bold font-mono text-[#ea6a2a]">
                  {formatCurrency(parseFloat(amount) || 0)}
                </span>
              </div>
              <input
                type="range"
                min="1000"
                max="100000"
                step="500"
                value={amount}
                onChange={(e) => handleAmountChange(e.target.value)}
                className="w-full accent-[#ea6a2a] cursor-pointer"
              />
              <input
                type="number"
                value={amount}
                onChange={(e) => handleAmountChange(e.target.value)}
                className="w-full mt-2 px-3.5 py-2 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm font-mono text-stone-900 dark:text-stone-100"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase">
                  Loan Duration (Months)
                </label>
                <span className="text-sm font-bold font-mono text-[#ea6a2a]">
                  {duration} Months
                </span>
              </div>
              <input
                type="range"
                min="6"
                max="60"
                step="6"
                value={duration}
                onChange={(e) => handleDurationChange(e.target.value)}
                className="w-full accent-[#ea6a2a] cursor-pointer"
              />
            </div>
          </div>

          {/* Income & Employment */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1.5">
                Monthly Net Income ($)
              </label>
              <input
                type="number"
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm text-stone-900 dark:text-stone-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1.5">
                Employment Status
              </label>
              <select
                value={employmentStatus}
                onChange={(e) => setEmploymentStatus(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm text-stone-900 dark:text-stone-100"
              >
                <option value="Full-Time Employed">Full-Time Employed</option>
                <option value="Self-Employed">Self-Employed / Contractor</option>
                <option value="Business Owner">Business Owner</option>
                <option value="Retired">Retired</option>
              </select>
            </div>
          </div>

          {/* Loan Purpose */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1.5">
              Purpose of Loan / Brief Description
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Home solar panel installation and heat pump upgrade"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm text-stone-900 dark:text-stone-100 resize-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 disabled:opacity-50 text-white font-semibold text-sm transition-all shadow-lg shadow-[#ea6a2a]/25 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Submitting Application...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  Submit Official Loan Application
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
