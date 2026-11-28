"use client";

import React, { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setTransferModalOpen } from "@/store/slices/uiSlice";
import { useCreateTransferMutation } from "@/store/api/apiSlice";
import { openReceiptModal } from "@/store/slices/transactionSlice";
import { formatCurrency } from "@/lib/utils";
import { X, ArrowRight, ShieldCheck, AlertCircle, Loader2 } from "lucide-react";

export function TransferModal() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.ui.activeTransferModal);
  const accounts = useAppSelector((state) => state.account.accounts);
  const selectedAccountId = useAppSelector((state) => state.account.selectedAccountId);

  const [createTransfer, { isLoading }] = useCreateTransferMutation();

  const [senderAccountId, setSenderAccountId] = useState(selectedAccountId || "");
  const [recipientAccountNumber, setRecipientAccountNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [pin, setPin] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  const currentSender = accounts.find((a) => a.id === senderAccountId) || accounts[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!senderAccountId || !recipientAccountNumber || !amount || !pin) {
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
        recipientAccountNumber: recipientAccountNumber.trim(),
        amount: numAmount,
        description: description || "Instant Fund Transfer",
        transactionPin: pin,
      }).unwrap();

      if (res.success && res.transaction) {
        dispatch(setTransferModalOpen(false));
        // Reset form
        setAmount("");
        setDescription("");
        setPin("");
        setRecipientAccountNumber("");
        // Show electronic receipt
        dispatch(openReceiptModal(res.transaction));
      }
    } catch (err: any) {
      setErrorMsg(err.data?.error || "Transfer failed. Please check balance and PIN.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#131110] border border-stone-200 dark:border-white/[0.1] rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-stone-200 dark:border-white/[0.07]">
          <div>
            <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">
              Transfer Funds
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              Instant domestic and intra-bank atomic settlement
            </p>
          </div>
          <button
            onClick={() => dispatch(setTransferModalOpen(false))}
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Sender Account */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1.5">
              From Account
            </label>
            <select
              value={senderAccountId}
              onChange={(e) => setSenderAccountId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.accountType} ({acc.accountNumber}) - Available: {formatCurrency(acc.balance)}
                </option>
              ))}
            </select>
            {currentSender && (
              <div className="mt-1 flex justify-between text-[11px] text-stone-500">
                <span>Single limit: {formatCurrency(currentSender.maxSingleTransaction)}</span>
                <span>Daily limit: {formatCurrency(currentSender.dailyTransferLimit)}</span>
              </div>
            )}
          </div>

          {/* Recipient Account Number */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1.5">
              Recipient Account Number
            </label>
            <input
              type="text"
              placeholder="e.g. BANK-20098412"
              value={recipientAccountNumber}
              onChange={(e) => setRecipientAccountNumber(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm font-mono text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a] placeholder:font-sans"
            />
          </div>

          {/* Transfer Amount */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1.5">
              Transfer Amount ($ USD)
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

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1.5">
              Description / Memo
            </label>
            <input
              type="text"
              placeholder="e.g. Invoice payment or Gift"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
            />
          </div>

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
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 disabled:opacity-50 text-white font-semibold text-sm transition-all shadow-lg shadow-[#ea6a2a]/25 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing Atomic Transfer...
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
  );
}
