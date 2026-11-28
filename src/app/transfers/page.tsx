"use client";

import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useCreateTransferMutation } from "@/store/api/apiSlice";
import { openReceiptModal } from "@/store/slices/transactionSlice";
import { formatCurrency } from "@/lib/utils";
import {
  ShieldCheck,
  AlertCircle,
  Loader2,
  ArrowRight,
} from "lucide-react";

export default function TransfersPage() {
  const dispatch = useAppDispatch();
  const accounts = useAppSelector((state) => state.account.accounts);
  const selectedAccountId = useAppSelector((state) => state.account.selectedAccountId);

  const [createTransfer, { isLoading }] = useCreateTransferMutation();

  const [senderAccountId, setSenderAccountId] = useState(selectedAccountId || "");
  const [transferMode, setTransferMode] = useState<"INTERNAL" | "BETWEEN_OWN">("INTERNAL");
  const [recipientAccountNumber, setRecipientAccountNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [pin, setPin] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const currentSender = accounts.find((a) => a.id === senderAccountId) || accounts[0];
  const otherOwnAccounts = accounts.filter((a) => a.id !== currentSender?.id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const targetAccountNum =
      transferMode === "BETWEEN_OWN" ? recipientAccountNumber : recipientAccountNumber.trim();

    if (!senderAccountId || !targetAccountNum || !amount || !pin) {
      setErrorMsg("Please complete all required fields.");
      return;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setErrorMsg("Please enter a valid transfer amount.");
      return;
    }

    try {
      const res = await createTransfer({
        senderAccountId,
        recipientAccountNumber: targetAccountNum,
        amount: numAmount,
        description: description || (transferMode === "BETWEEN_OWN" ? "Internal Account Reallocation" : "Fund Transfer"),
        transactionPin: pin,
      }).unwrap();

      if (res.success && res.transaction) {
        setSuccessMsg(`Transfer of ${formatCurrency(numAmount)} completed successfully!`);
        dispatch(openReceiptModal(res.transaction));
        setAmount("");
        setDescription("");
        setPin("");
        if (transferMode === "INTERNAL") setRecipientAccountNumber("");
      }
    } catch (err: any) {
      setErrorMsg(err.data?.error || "Transfer failed. Please check account balance and PIN.");
    }
  };

  return (
    <DashboardLayout allowedRoles={["CUSTOMER"]}>
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Fund Transfer Portal
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time atomic transfer engine with instantaneous settlement and electronic receipting
          </p>
        </div>

        {/* Transfer Mode Switch */}
        <div className="grid grid-cols-2 p-1.5 bg-slate-100 dark:bg-[#1c1815] rounded-2xl">
          <button
            type="button"
            onClick={() => {
              setTransferMode("INTERNAL");
              setRecipientAccountNumber("");
              setErrorMsg("");
            }}
            className={`py-2.5 text-xs font-semibold rounded-xl transition-all ${
              transferMode === "INTERNAL"
                ? "bg-white dark:bg-[#2a231e] text-[#ea6a2a] shadow-sm"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            Transfer to Another Customer
          </button>
          <button
            type="button"
            disabled={accounts.length < 2}
            onClick={() => {
              if (accounts.length >= 2) {
                setTransferMode("BETWEEN_OWN");
                setRecipientAccountNumber(otherOwnAccounts[0]?.accountNumber || "");
                setErrorMsg("");
              }
            }}
            className={`py-2.5 text-xs font-semibold rounded-xl transition-all ${
              transferMode === "BETWEEN_OWN"
                ? "bg-white dark:bg-[#2a231e] text-[#ea6a2a] shadow-sm"
                : "text-slate-600 dark:text-slate-400 disabled:opacity-40"
            }`}
          >
            Between My Own Accounts {accounts.length < 2 && "(Needs 2+ accounts)"}
          </button>
        </div>

        {/* Card Form */}
        <div className="bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 flex items-start gap-2.5 text-rose-700 dark:text-rose-400 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-400 text-xs font-medium">
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Sender Account */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                From Source Account
              </label>
              <select
                value={senderAccountId}
                onChange={(e) => {
                  setSenderAccountId(e.target.value);
                  if (transferMode === "BETWEEN_OWN") {
                    const remaining = accounts.filter((a) => a.id !== e.target.value);
                    if (remaining[0]) setRecipientAccountNumber(remaining[0].accountNumber);
                  }
                }}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.accountType} ({acc.accountNumber}) — Available: {formatCurrency(acc.balance)}
                  </option>
                ))}
              </select>

              {currentSender && (
                <div className="mt-2 p-3 bg-slate-50 dark:bg-white/[0.03] rounded-xl text-xs flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Available Balance: <strong className="text-[#ea6a2a] font-mono">{formatCurrency(currentSender.balance)}</strong></span>
                  <span>Daily Cap Remaining: <strong className="font-mono">{formatCurrency(currentSender.dailyTransferLimit)}</strong></span>
                </div>
              )}
            </div>

            {/* Recipient Account */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                {transferMode === "BETWEEN_OWN" ? "To My Own Account" : "Recipient Bank Account Number"}
              </label>

              {transferMode === "BETWEEN_OWN" ? (
                <select
                  value={recipientAccountNumber}
                  onChange={(e) => setRecipientAccountNumber(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
                >
                  {otherOwnAccounts.map((acc) => (
                    <option key={acc.id} value={acc.accountNumber}>
                      {acc.accountType} ({acc.accountNumber}) — Balance: {formatCurrency(acc.balance)}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="space-y-1.5">
                  <input
                    type="text"
                    placeholder="e.g. BANK-20098412"
                    value={recipientAccountNumber}
                    onChange={(e) => setRecipientAccountNumber(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a] placeholder:font-sans"
                  />
                  <div className="flex gap-2 text-[11px] text-slate-500">
                    <span>Quick test recipient accounts:</span>
                    <button
                      type="button"
                      onClick={() => setRecipientAccountNumber("BANK-20098412")}
                      className="text-[#ea6a2a] hover:underline font-mono"
                    >
                      BANK-20098412 (Sarah)
                    </button>
                    <span>|</span>
                    <button
                      type="button"
                      onClick={() => setRecipientAccountNumber("BANK-30045187")}
                      className="text-[#ea6a2a] hover:underline font-mono"
                    >
                      BANK-30045187 (Robert)
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Transfer Amount */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                Transfer Amount ($ USD)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-slate-400 font-bold">$</span>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="w-full pl-9 pr-4 py-3 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-base font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                Transaction Description / Memo
              </label>
              <input
                type="text"
                placeholder="e.g. Monthly rent, consulting invoice, or birthday gift"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
              />
            </div>

            {/* Security PIN */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1.5 flex justify-between">
                <span>Security PIN (4-Digits)</span>
                <span className="text-[11px] text-[#ea6a2a] font-normal">Demo default: 1234</span>
              </label>
              <input
                type="password"
                maxLength={4}
                placeholder="••••"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                required
                className="w-full px-4 py-3 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-base font-mono tracking-widest text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a] text-center"
              />
            </div>

            <div className="pt-3">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 disabled:opacity-50 text-white font-medium text-sm transition-colors shadow-md flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Executing Atomic Ledger Transfer...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Authorize & Transfer Funds
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
