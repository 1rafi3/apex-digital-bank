"use client";

import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useGetTransactionsQuery, useCreateAccountMutation } from "@/store/api/apiSlice";
import { setSelectedAccountId } from "@/store/slices/accountSlice";
import { generateStatementPDF, exportStatementCSV } from "@/lib/pdf-generator";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/common/StatusBadge";
import {
  FileSpreadsheet,
  FileText,
  PlusCircle,
  ShieldCheck,
  CheckCircle2,
  Loader2,
} from "lucide-react";

export default function AccountsPage() {
  const dispatch = useAppDispatch();
  const accounts = useAppSelector((state) => state.account.accounts);
  const selectedAccountId = useAppSelector((state) => state.account.selectedAccountId);

  const activeAccount = accounts.find((a) => a.id === selectedAccountId) || accounts[0];

  const { data: txnData } = useGetTransactionsQuery(
    activeAccount ? { accountId: activeAccount.id, limit: 100 } : undefined
  );

  const [createAccountMutation, { isLoading: isCreating }] = useCreateAccountMutation();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newAccountType, setNewAccountType] = useState("SAVINGS");
  const [pin, setPin] = useState("1234");
  const [msg, setMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const transactions = txnData?.transactions || [];

  const handleDownloadPDF = () => {
    if (!activeAccount) return;
    generateStatementPDF(activeAccount, transactions, "Last 30 Days");
  };

  const handleExportCSV = () => {
    if (!activeAccount) return;
    exportStatementCSV(activeAccount, transactions);
  };

  const handleOpenAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    setErrorMsg("");

    try {
      const res = await createAccountMutation({
        accountType: newAccountType,
        initialDeposit: 0,
        transactionPin: pin,
      }).unwrap();

      if (res.success) {
        setMsg(`New ${newAccountType} account (${res.account.accountNumber}) opened successfully!`);
        setTimeout(() => {
          setIsCreateOpen(false);
          setMsg("");
        }, 1500);
      }
    } catch (err: any) {
      setErrorMsg(err.data?.error || "Failed to open account.");
    }
  };

  return (
    <DashboardLayout allowedRoles={["CUSTOMER"]}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
              Bank Account Management
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              View account balances, limits, and export certified financial statements
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsCreateOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white font-medium text-xs shadow-sm transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              Open Additional Account
            </button>
          </div>
        </div>

        {/* Modal: Open Additional Account */}
        {isCreateOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] rounded-2xl p-6 max-w-md w-full shadow-2xl">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-2">
                Open Additional Bank Account
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Choose the account type that suits your personal or business goals.
              </p>

              {msg && (
                <div className="p-3 mb-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs rounded-xl">
                  {msg}
                </div>
              )}
              {errorMsg && (
                <div className="p-3 mb-3 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs rounded-xl">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleOpenAccount} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">
                    Account Type
                  </label>
                  <select
                    value={newAccountType}
                    onChange={(e) => setNewAccountType(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-sm"
                  >
                    <option value="SAVINGS">High-Yield Savings Account</option>
                    <option value="CURRENT">Current / Checking Account</option>
                    <option value="BUSINESS">Commercial Business Account</option>
                  </select>
                </div>

                <div className="p-3 rounded-xl bg-stone-50 dark:bg-white/[0.04] border border-stone-200 dark:border-white/[0.07] text-[11px] text-stone-500 dark:text-stone-400">
                  New self-service accounts open at <strong className="font-mono text-stone-900 dark:text-white">$0.00</strong>. You can fund it immediately via internal transfer or a verified deposit request.
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1 flex justify-between">
                    <span>Transaction PIN (4-Digits)</span>
                    <span className="text-[10px] text-[#ea6a2a]">Default: 1234</span>
                  </label>
                  <input
                    type="password"
                    maxLength={4}
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-sm font-mono tracking-widest text-center"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={isCreating}
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white font-medium text-xs shadow-sm flex items-center justify-center gap-1.5"
                  >
                    {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm & Open"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCreateOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-white/[0.1] text-slate-700 dark:text-slate-300 text-xs font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Account Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {accounts.map((acc) => {
            const isSelected = acc.id === activeAccount?.id;
            return (
              <div
                key={acc.id}
                onClick={() => dispatch(setSelectedAccountId(acc.id))}
                className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                  isSelected
                    ? "bg-white dark:bg-[#131110] border-[#ea6a2a] ring-2 ring-[#ea6a2a]/20 shadow-md"
                    : "bg-white dark:bg-[#131110] border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold font-mono text-[#ea6a2a] uppercase">
                    {acc.accountType} ACCOUNT
                  </span>
                  <StatusBadge status={acc.status} size="sm" />
                </div>

                <div className="text-2xl font-black font-mono text-slate-900 dark:text-slate-100">
                  {formatCurrency(acc.balance)}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-1">
                  {acc.accountNumber}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/[0.08]/80 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Opened: {formatDate(acc.createdAt).split(",")[0]}</span>
                  {isSelected ? (
                    <span className="font-semibold text-[#ea6a2a] flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Selected
                    </span>
                  ) : (
                    <span className="text-slate-400">Click to Select</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Account Deep Dive & Limits */}
        {activeAccount && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Account Details & Limits */}
            <div className="lg:col-span-2 p-6 rounded-3xl bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Account Parameters & Transaction Limits
                  </h3>
                  <p className="text-xs text-slate-400">
                    Regulatory security thresholds enforced by core banking engine
                  </p>
                </div>
                <StatusBadge status={activeAccount.status} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.1]">
                  <span className="text-[11px] uppercase font-semibold text-slate-500 dark:text-slate-400 block">
                    Daily Transfer Limit
                  </span>
                  <span className="text-xl font-bold font-mono text-slate-900 dark:text-slate-100 mt-1 block">
                    {formatCurrency(activeAccount.dailyTransferLimit)}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-1 block">24-hour rolling window</span>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.1]">
                  <span className="text-[11px] uppercase font-semibold text-slate-500 dark:text-slate-400 block">
                    Single Transaction Max
                  </span>
                  <span className="text-xl font-bold font-mono text-slate-900 dark:text-slate-100 mt-1 block">
                    {formatCurrency(activeAccount.maxSingleTransaction)}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-1 block">Per transfer cap</span>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.1]">
                  <span className="text-[11px] uppercase font-semibold text-slate-500 dark:text-slate-400 block">
                    Minimum Reserve Balance
                  </span>
                  <span className="text-xl font-bold font-mono text-slate-900 dark:text-slate-100 mt-1 block">
                    {formatCurrency(activeAccount.minBalance)}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-1 block">Required standing balance</span>
                </div>
              </div>

              {/* Security features */}
              <div className="p-4 rounded-xl bg-teal-50/50 dark:bg-teal-950/20 border border-teal-100 dark:border-teal-900/40 text-xs space-y-2">
                <div className="font-semibold text-teal-800 dark:text-teal-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#ea6a2a]" />
                  Account Security Status
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Your account is protected with a 4-digit security PIN required for all fund transfers and cash withdrawals. Suspicious velocities and unusual location logins are automatically monitored.
                </p>
              </div>
            </div>

            {/* Statement Export Widget */}
            <div className="p-6 rounded-3xl bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-1">
                  Download Statement
                </h3>
                <p className="text-xs text-slate-400 mb-5">
                  Generate official account records certified by Apex Digital Bank
                </p>

                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#1c1815] text-xs flex justify-between">
                    <span className="text-slate-500">Account:</span>
                    <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
                      {activeAccount.accountNumber}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#1c1815] text-xs flex justify-between">
                    <span className="text-slate-500">Total Entries:</span>
                    <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
                      {transactions.length} records
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-6">
                <button
                  onClick={handleDownloadPDF}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white font-medium text-xs transition-colors shadow-sm flex items-center justify-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  Download PDF Statement
                </button>
                <button
                  onClick={handleExportCSV}
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-300 dark:border-white/[0.1] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium text-xs transition-colors flex items-center justify-center gap-2"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  Export CSV Spreadsheet
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
