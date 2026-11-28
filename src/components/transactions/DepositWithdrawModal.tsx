"use client";

import React, { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setDepositWithdrawModalOpen } from "@/store/slices/uiSlice";
import { useSubmitDepositWithdrawalMutation } from "@/store/api/apiSlice";
import { formatCurrency } from "@/lib/utils";
import { X, ArrowDownLeft, ArrowUpRight, AlertCircle, Loader2 } from "lucide-react";

export function DepositWithdrawModal() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.ui.activeDepositWithdrawModal);
  const accounts = useAppSelector((state) => state.account.accounts);
  const selectedAccountId = useAppSelector((state) => state.account.selectedAccountId);

  const [submitRequest, { isLoading }] = useSubmitDepositWithdrawalMutation();

  const [type, setType] = useState<"DEPOSIT" | "WITHDRAWAL">("DEPOSIT");
  const [accountId, setAccountId] = useState(selectedAccountId || "");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [pin, setPin] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  if (!isOpen) return null;

  const currentAcc = accounts.find((a) => a.id === accountId) || accounts[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setErrorMsg("Please enter a valid amount.");
      return;
    }

    if (type === "WITHDRAWAL" && !pin) {
      setErrorMsg("Transaction PIN is required for withdrawal requests.");
      return;
    }

    try {
      const res = await submitRequest({
        accountId: accountId || accounts[0]?.id,
        type,
        amount: numAmount,
        description: description || `${type} request`,
        transactionPin: pin || undefined,
      }).unwrap();

      if (res.success) {
        setSuccessMsg(
          `${type} request for $${numAmount.toFixed(
            2
          )} submitted! Bank staff/admin will review and approve.`
        );
        setTimeout(() => {
          dispatch(setDepositWithdrawModalOpen(false));
          setAmount("");
          setDescription("");
          setPin("");
          setSuccessMsg("");
        }, 1800);
      }
    } catch (err: any) {
      setErrorMsg(err.data?.error || "Submission failed. Please check balance and PIN.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#131110] border border-stone-200 dark:border-white/[0.1] rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-stone-200 dark:border-white/[0.07]">
          <div>
            <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">
              Deposit / Withdrawal Request
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              Counter deposit & cash pickup workflow
            </p>
          </div>
          <button
            onClick={() => dispatch(setDepositWithdrawModalOpen(false))}
            className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-white/[0.06]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="grid grid-cols-2 p-1.5 mx-6 mt-4 bg-stone-100 dark:bg-[#1c1815] rounded-2xl">
          <button
            type="button"
            onClick={() => {
              setType("DEPOSIT");
              setErrorMsg("");
            }}
            className={`flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-xl transition-all ${
              type === "DEPOSIT"
                ? "bg-white dark:bg-[#2a231e] text-emerald-600 dark:text-emerald-400 shadow-sm"
                : "text-stone-600 dark:text-stone-400"
            }`}
          >
            <ArrowDownLeft className="w-4 h-4" />
            Deposit Funds
          </button>
          <button
            type="button"
            onClick={() => {
              setType("WITHDRAWAL");
              setErrorMsg("");
            }}
            className={`flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-xl transition-all ${
              type === "WITHDRAWAL"
                ? "bg-white dark:bg-[#2a231e] text-[#ea6a2a] shadow-sm"
                : "text-stone-600 dark:text-stone-400"
            }`}
          >
            <ArrowUpRight className="w-4 h-4" />
            Withdraw Cash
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1.5">
              Select Bank Account
            </label>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.accountType} ({acc.accountNumber}) - Available: {formatCurrency(acc.balance)}
                </option>
              ))}
            </select>
            {currentAcc && (
              <span className="text-[11px] text-stone-500 mt-1 block">
                Current Balance: {formatCurrency(currentAcc.balance)} | Status: {currentAcc.status}
              </span>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1.5">
              {type === "DEPOSIT" ? "Deposit Amount ($ USD)" : "Withdrawal Amount ($ USD)"}
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-stone-400 font-semibold">$</span>
              <input
                type="number"
                step="0.01"
                min="1"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                className="w-full pl-8 pr-3.5 py-2.5 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm font-mono text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1.5">
              Description / Notes
            </label>
            <input
              type="text"
              placeholder={type === "DEPOSIT" ? "e.g. Payroll check deposit" : "e.g. Branch counter cash pickup"}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
            />
          </div>

          {type === "WITHDRAWAL" && (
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
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 px-4 rounded-2xl text-white font-semibold text-sm transition-all shadow-lg flex items-center justify-center gap-2 ${
                type === "DEPOSIT"
                  ? "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20"
                  : "bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 shadow-[#ea6a2a]/25"
              } disabled:opacity-50`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Submitting Request...
                </>
              ) : (
                <>Submit {type === "DEPOSIT" ? "Deposit" : "Withdrawal"} Request</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
