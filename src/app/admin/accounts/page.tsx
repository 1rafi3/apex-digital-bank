"use client";

import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useGetAccountsQuery,
  useCreateAccountMutation,
  useUpdateAccountLimitsMutation,
  useToggleFreezeAccountMutation,
  useGetCustomersQuery,
} from "@/store/api/apiSlice";
import { formatCurrency } from "@/lib/utils";
import { StatusBadge } from "@/components/common/StatusBadge";
import {
  PlusCircle,
  Sliders,
  Lock,
  Unlock,
  Search,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export default function AdminAccountsPage() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const { data, isLoading } = useGetAccountsQuery({
    search: search || undefined,
    type: typeFilter !== "ALL" ? typeFilter : undefined,
    status: statusFilter !== "ALL" ? statusFilter : undefined,
  });

  const { data: customerData } = useGetCustomersQuery({ limit: 100 } as any);

  const [createAccountMutation, { isLoading: isCreating }] = useCreateAccountMutation();
  const [updateLimitsMutation, { isLoading: isUpdatingLimits }] =
    useUpdateAccountLimitsMutation();
  const [toggleFreezeMutation] =
    useToggleFreezeAccountMutation();

  // Create Modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [targetUserId, setTargetUserId] = useState("");
  const [accountType, setAccountType] = useState("SAVINGS");
  const [initialDeposit, setInitialDeposit] = useState("1000");
  const [createPin, setCreatePin] = useState("1234");
  const [createMsg, setCreateMsg] = useState("");
  const [createErr, setCreateErr] = useState("");

  // Edit Limits Modal
  const [selectedAccForLimits, setSelectedAccForLimits] = useState<any | null>(null);
  const [dailyLimit, setDailyLimit] = useState("");
  const [maxSingle, setMaxSingle] = useState("");
  const [minBalance, setMinBalance] = useState("");
  const [limitMsg, setLimitMsg] = useState("");
  const [limitErr, setLimitErr] = useState("");

  const accounts = data?.accounts || [];
  const customers = customerData?.customers || [];

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateMsg("");
    setCreateErr("");

    try {
      const res = await createAccountMutation({
        userId: targetUserId || customers[0]?.id,
        accountType,
        initialDeposit: parseFloat(initialDeposit) || 0,
        transactionPin: createPin,
      }).unwrap();

      if (res.success) {
        setCreateMsg(`Account ${res.account.accountNumber} created successfully!`);
        setTimeout(() => {
          setIsCreateOpen(false);
          setCreateMsg("");
        }, 1500);
      }
    } catch (err: any) {
      setCreateErr(err.data?.error || "Failed to create account.");
    }
  };

  const handleOpenLimitsModal = (acc: any) => {
    setSelectedAccForLimits(acc);
    setDailyLimit(acc.dailyTransferLimit.toString());
    setMaxSingle(acc.maxSingleTransaction.toString());
    setMinBalance(acc.minBalance.toString());
    setLimitMsg("");
    setLimitErr("");
  };

  const handleUpdateLimits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAccForLimits) return;
    setLimitMsg("");
    setLimitErr("");

    try {
      const res = await updateLimitsMutation({
        id: selectedAccForLimits.id,
        dailyTransferLimit: parseFloat(dailyLimit) || 5000,
        maxSingleTransaction: parseFloat(maxSingle) || 2500,
        minBalance: parseFloat(minBalance) || 25,
      }).unwrap();

      if (res.success) {
        setLimitMsg("Account transaction limits updated successfully!");
        setTimeout(() => {
          setSelectedAccForLimits(null);
          setLimitMsg("");
        }, 1500);
      }
    } catch (err: any) {
      setLimitErr(err.data?.error || "Failed to update limits.");
    }
  };

  const handleToggleFreeze = async (acc: any) => {
    const nextStatus = acc.status === "ACTIVE" ? "FROZEN" : "ACTIVE";
    try {
      await toggleFreezeMutation({
        id: acc.id,
        status: nextStatus,
      }).unwrap();
    } catch {
      //
    }
  };

  return (
    <DashboardLayout allowedRoles={["ADMIN"]}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
              Bank Account Management & Limits
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Configure account parameters, freeze/unfreeze assets, and set transaction caps
            </p>
          </div>

          <button
            onClick={() => {
              setIsCreateOpen(true);
              setTargetUserId(customers[0]?.id || "");
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white font-medium text-xs shadow-sm transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            Create Bank Account
          </button>
        </div>

        {/* Modal: Create Bank Account */}
        {isCreateOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] rounded-2xl p-6 max-w-md w-full shadow-2xl">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Create Customer Bank Account
                </h3>
                <button
                  onClick={() => setIsCreateOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {createMsg && (
                <div className="p-3 mb-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{createMsg}</span>
                </div>
              )}
              {createErr && (
                <div className="p-3 mb-3 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <span>{createErr}</span>
                </div>
              )}

              <form onSubmit={handleCreateAccount} className="space-y-4 text-xs">
                <div>
                  <label className="block uppercase font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Select Customer
                  </label>
                  <select
                    value={targetUserId}
                    onChange={(e) => setTargetUserId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl"
                  >
                    {customers.map((c: any) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block uppercase font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Account Classification
                  </label>
                  <select
                    value={accountType}
                    onChange={(e) => setAccountType(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl"
                  >
                    <option value="SAVINGS">Savings Account</option>
                    <option value="CURRENT">Current / Checking</option>
                    <option value="BUSINESS">Business Account</option>
                  </select>
                </div>

                <div>
                  <label className="block uppercase font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Opening Deposit ($)
                  </label>
                  <input
                    type="number"
                    value={initialDeposit}
                    onChange={(e) => setInitialDeposit(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl font-mono"
                  />
                </div>

                <div>
                  <label className="block uppercase font-semibold text-slate-700 dark:text-slate-300 mb-1 flex justify-between">
                    <span>Transaction PIN</span>
                    <span className="text-[10px] text-[#ea6a2a]">Default: 1234</span>
                  </label>
                  <input
                    type="password"
                    maxLength={4}
                    value={createPin}
                    onChange={(e) => setCreatePin(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl font-mono text-center tracking-widest"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={isCreating}
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white font-semibold flex items-center justify-center gap-1.5"
                  >
                    {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create Account"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCreateOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-white/[0.1] text-slate-700 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Edit Account Limits */}
        {selectedAccForLimits && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] rounded-2xl p-6 max-w-md w-full shadow-2xl">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Configure Account Limits
                  </h3>
                  <p className="text-xs text-slate-400 font-mono">
                    Account: {selectedAccForLimits.accountNumber} ({selectedAccForLimits.user?.name})
                  </p>
                </div>
                <button
                  onClick={() => setSelectedAccForLimits(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {limitMsg && (
                <div className="p-3 mb-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{limitMsg}</span>
                </div>
              )}
              {limitErr && (
                <div className="p-3 mb-3 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <span>{limitErr}</span>
                </div>
              )}

              <form onSubmit={handleUpdateLimits} className="space-y-4 text-xs">
                <div>
                  <label className="block uppercase font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Daily Transfer Limit ($)
                  </label>
                  <input
                    type="number"
                    value={dailyLimit}
                    onChange={(e) => setDailyLimit(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl font-mono"
                  />
                  <span className="text-[10px] text-slate-400">Total cumulative transfer limit per 24 hours.</span>
                </div>

                <div>
                  <label className="block uppercase font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Maximum Single Transaction Amount ($)
                  </label>
                  <input
                    type="number"
                    value={maxSingle}
                    onChange={(e) => setMaxSingle(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl font-mono"
                  />
                  <span className="text-[10px] text-slate-400">Single transfer cap allowed without manager override.</span>
                </div>

                <div>
                  <label className="block uppercase font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Minimum Reserve Balance ($)
                  </label>
                  <input
                    type="number"
                    value={minBalance}
                    onChange={(e) => setMinBalance(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl font-mono"
                  />
                  <span className="text-[10px] text-slate-400">Account balance cannot drop below this minimum.</span>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={isUpdatingLimits}
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white font-semibold flex items-center justify-center gap-1.5"
                  >
                    {isUpdatingLimits ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save New Limits"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedAccForLimits(null)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-white/[0.1] text-slate-700 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row items-center gap-3 p-4 bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] rounded-2xl shadow-sm">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search by account number, owner name, or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-200 dark:border-white/[0.1] rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-200 dark:border-white/[0.1] rounded-xl text-xs"
            >
              <option value="ALL">All Account Types</option>
              <option value="SAVINGS">Savings</option>
              <option value="CURRENT">Current / Checking</option>
              <option value="BUSINESS">Business</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-200 dark:border-white/[0.1] rounded-xl text-xs"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="FROZEN">Frozen</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>
        </div>

        {/* Bank Accounts Table */}
        <div className="rounded-3xl bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 uppercase font-semibold">
                  <th className="py-3 px-4">Account Number</th>
                  <th className="py-3 px-4">Owner Name</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Balance</th>
                  <th className="py-3 px-4">Limits (Daily / Single)</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Loading accounts...
                    </td>
                  </tr>
                ) : accounts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      No bank accounts found matching criteria.
                    </td>
                  </tr>
                ) : (
                  accounts.map((acc) => (
                    <tr
                      key={acc.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-slate-100 select-all">
                        {acc.accountNumber}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-slate-200">
                        {acc.user?.name || "Customer"}
                      </td>
                      <td className="py-3.5 px-4 font-medium">
                        {acc.accountType}
                      </td>
                      <td className="py-3.5 px-4 font-bold font-mono text-slate-900 dark:text-slate-100">
                        {formatCurrency(acc.balance)}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-500 text-[11px]">
                        {formatCurrency(acc.dailyTransferLimit)} / {formatCurrency(acc.maxSingleTransaction)}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={acc.status} size="sm" />
                      </td>
                      <td className="py-3.5 px-4 text-right flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenLimitsModal(acc)}
                          title="Configure Limits"
                          className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-white/[0.1] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-semibold flex items-center gap-1"
                        >
                          <Sliders className="w-3 h-3" /> Limits
                        </button>
                        <button
                          onClick={() => handleToggleFreeze(acc)}
                          title={acc.status === "ACTIVE" ? "Freeze Account" : "Unfreeze Account"}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 ${
                            acc.status === "ACTIVE"
                              ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 hover:bg-rose-100"
                              : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 hover:bg-emerald-100"
                          }`}
                        >
                          {acc.status === "ACTIVE" ? (
                            <>
                              <Lock className="w-3 h-3" /> Freeze
                            </>
                          ) : (
                            <>
                              <Unlock className="w-3 h-3" /> Unfreeze
                            </>
                          )}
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
