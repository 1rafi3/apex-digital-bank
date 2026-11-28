"use client";

import React from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { closeReceiptModal } from "@/store/slices/transactionSlice";
import { generateReceiptPDF } from "@/lib/pdf-generator";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "../common/StatusBadge";
import { X, Download, ShieldCheck, ArrowUpRight, ArrowDownLeft, Building2 } from "lucide-react";

export function ReceiptModal() {
  const dispatch = useAppDispatch();
  const { isReceiptModalOpen, selectedTransactionForReceipt } = useAppSelector(
    (state) => state.transaction
  );

  if (!isReceiptModalOpen || !selectedTransactionForReceipt) return null;

  const t = selectedTransactionForReceipt;
  const isDebit = t.type === "WITHDRAWAL" || (t.type === "TRANSFER" && t.senderAccount);

  const handleDownload = () => {
    generateReceiptPDF(t);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white dark:bg-[#131110] border border-stone-200 dark:border-white/[0.1] rounded-3xl shadow-2xl overflow-hidden">
        {/* Top Header Banner */}
        <div className="copper-glow-panel p-6 text-white relative border-b border-white/[0.08]">
          <button
            onClick={() => dispatch(closeReceiptModal())}
            className="absolute top-4 right-4 p-1.5 text-stone-400 hover:text-white rounded-full bg-white/[0.08] hover:bg-white/[0.15] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center space-x-2 text-[#f48c4e] mb-2">
            <Building2 className="w-5 h-5" />
            <span className="text-xs uppercase tracking-widest font-bold">Apex Digital Bank</span>
          </div>

          <p className="text-xs text-stone-400">Electronic Transaction Receipt</p>
          <div className="mt-4 flex items-baseline justify-between">
            <div>
              <span className="text-xs text-stone-400 block uppercase font-medium">Amount</span>
              <span className="text-3xl font-extrabold tracking-tight text-white font-mono">
                {formatCurrency(t.amount)}
              </span>
            </div>
            <StatusBadge status={t.status} />
          </div>
        </div>

        {/* Receipt Body */}
        <div className="p-6 space-y-4">
          <div className="bg-stone-50 dark:bg-[#1a1714] rounded-2xl p-4 border border-stone-100 dark:border-white/[0.06] space-y-3 text-sm">
            <div className="flex justify-between items-center py-1 border-b border-stone-200/60 dark:border-white/[0.06]">
              <span className="text-stone-500 dark:text-stone-400">Reference ID</span>
              <span className="font-mono font-medium text-stone-900 dark:text-stone-100 select-all">
                {t.reference}
              </span>
            </div>

            <div className="flex justify-between items-center py-1 border-b border-stone-200/60 dark:border-white/[0.06]">
              <span className="text-stone-500 dark:text-stone-400">Transaction Type</span>
              <span className="font-medium text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                {isDebit ? (
                  <ArrowUpRight className="w-4 h-4 text-rose-500" />
                ) : (
                  <ArrowDownLeft className="w-4 h-4 text-emerald-500" />
                )}
                {t.type.replace(/_/g, " ")}
              </span>
            </div>

            <div className="flex justify-between items-center py-1 border-b border-stone-200/60 dark:border-white/[0.06]">
              <span className="text-stone-500 dark:text-stone-400">Timestamp</span>
              <span className="font-medium text-stone-900 dark:text-stone-100">
                {formatDate(t.createdAt)}
              </span>
            </div>

            {t.senderAccount && (
              <div className="flex justify-between items-center py-1 border-b border-stone-200/60 dark:border-white/[0.06]">
                <span className="text-stone-500 dark:text-stone-400">Sender Account</span>
                <span className="font-mono font-medium text-stone-900 dark:text-stone-100 text-right">
                  {t.senderAccount.accountNumber}
                  {t.senderAccount.user && (
                    <span className="text-xs text-stone-400 block font-sans">
                      {t.senderAccount.user.name}
                    </span>
                  )}
                </span>
              </div>
            )}

            {t.receiverAccount && (
              <div className="flex justify-between items-center py-1 border-b border-stone-200/60 dark:border-white/[0.06]">
                <span className="text-stone-500 dark:text-stone-400">Recipient Account</span>
                <span className="font-mono font-medium text-stone-900 dark:text-stone-100 text-right">
                  {t.receiverAccount.accountNumber}
                  {t.receiverAccount.user && (
                    <span className="text-xs text-stone-400 block font-sans">
                      {t.receiverAccount.user.name}
                    </span>
                  )}
                </span>
              </div>
            )}

            <div className="flex justify-between items-center py-1 border-b border-stone-200/60 dark:border-white/[0.06]">
              <span className="text-stone-500 dark:text-stone-400">Processing Fee</span>
              <span className="font-medium text-stone-900 dark:text-stone-100">
                {formatCurrency(t.fee)}
              </span>
            </div>

            <div className="flex justify-between items-start py-1">
              <span className="text-stone-500 dark:text-stone-400">Description</span>
              <span className="font-medium text-stone-900 dark:text-stone-100 text-right max-w-[200px]">
                {t.description || "N/A"}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-xs text-stone-400 dark:text-stone-500">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Cryptographically certified by Apex Core Banking Engine.</span>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={handleDownload}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white font-semibold text-sm transition-all shadow-lg shadow-[#ea6a2a]/20"
            >
              <Download className="w-4 h-4" />
              Download PDF Receipt
            </button>
            <button
              onClick={() => dispatch(closeReceiptModal())}
              className="px-4 py-2.5 rounded-2xl border border-stone-300 dark:border-white/[0.1] text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-white/[0.05] text-sm font-medium transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
