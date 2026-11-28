"use client";

import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useGetCustomersQuery,
  useGetCustomerDetailsQuery,
  useUpdateUserStatusMutation,
} from "@/store/api/apiSlice";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/common/StatusBadge";
import {
  Search,
  ShieldCheck,
  Ban,
  X,
  Loader2,
} from "lucide-react";

export default function AdminCustomersPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  const { data, isLoading } = useGetCustomersQuery({
    search: search || undefined,
    status: status !== "ALL" ? status : undefined,
  });

  const { data: detailData, isLoading: isDetailLoading } = useGetCustomerDetailsQuery(
    selectedCustomerId || "",
    { skip: !selectedCustomerId }
  );

  const [updateUserStatusMutation, { isLoading: isUpdatingStatus }] =
    useUpdateUserStatusMutation();

  const customers = data?.customers || [];
  const customerDetail = detailData?.customer;
  const customerAccounts = detailData?.accounts || [];
  const customerTransactions = detailData?.transactions || [];

  const handleStatusChange = async (newStatus: "ACTIVE" | "INACTIVE" | "BLOCKED") => {
    if (!selectedCustomerId) return;
    try {
      await updateUserStatusMutation({
        id: selectedCustomerId,
        status: newStatus,
      }).unwrap();
    } catch {
      //
    }
  };

  return (
    <DashboardLayout allowedRoles={["ADMIN"]}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Customer Directory & Security Controls
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Activate, deactivate, block suspicious profiles, and inspect customer transaction ledgers
          </p>
        </div>

        {/* Filter / Search Bar */}
        <div className="flex flex-col sm:flex-row items-center gap-3 p-4 bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] rounded-2xl shadow-sm">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search by customer name, email, phone, or account number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-200 dark:border-white/[0.1] rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
            />
          </div>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-200 dark:border-white/[0.1] rounded-xl text-xs"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active Only</option>
            <option value="INACTIVE">Inactive Only</option>
            <option value="BLOCKED">Blocked Only</option>
          </select>
        </div>

        {/* Customer Directory Table */}
        <div className="rounded-3xl bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 uppercase font-semibold">
                  <th className="py-3 px-4">Customer Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Contact Phone</th>
                  <th className="py-3 px-4">Active Accounts</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Onboarded</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Loading customer directory...
                    </td>
                  </tr>
                ) : customers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      No customers found.
                    </td>
                  </tr>
                ) : (
                  customers.map((c: any) => (
                    <tr
                      key={c.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-slate-100">
                        {c.name}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">
                        {c.email}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-400">
                        {c.phone || "—"}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col gap-0.5">
                          {c.accounts?.map((acc: any) => (
                            <span key={acc.id} className="font-mono text-[11px] text-[#ea6a2a]">
                              {acc.accountNumber} ({formatCurrency(acc.balance)})
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={c.status} size="sm" />
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                        {formatDate(c.createdAt).split(",")[0]}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setSelectedCustomerId(c.id)}
                          className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white font-medium text-[11px] transition-colors"
                        >
                          Manage Profile
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal: Customer Deep Profile & Status Modification */}
        {selectedCustomerId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] rounded-2xl p-6 max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Customer Profile & Ledger Inspection
                  </h3>
                  <p className="text-xs text-slate-400">
                    Executive management, status controls, and complete financial audit trail
                  </p>
                </div>
                <button
                  onClick={() => setSelectedCustomerId(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {isDetailLoading || !customerDetail ? (
                <div className="py-12 text-center text-slate-400">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#ea6a2a]" />
                  Loading customer file...
                </div>
              ) : (
                <div className="space-y-5 text-xs">
                  {/* Status Banner & Action Buttons */}
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="text-slate-400 block text-[11px] uppercase font-bold">
                        Current Account Status
                      </span>
                      <div className="flex items-center gap-2 mt-1">
                        <StatusBadge status={customerDetail.status} />
                        <span className="text-slate-600 dark:text-slate-300 font-medium">
                          {customerDetail.name} ({customerDetail.email})
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {customerDetail.status !== "ACTIVE" && (
                        <button
                          disabled={isUpdatingStatus}
                          onClick={() => handleStatusChange("ACTIVE")}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] flex items-center gap-1"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" /> Activate
                        </button>
                      )}
                      {customerDetail.status === "ACTIVE" && (
                        <button
                          disabled={isUpdatingStatus}
                          onClick={() => handleStatusChange("INACTIVE")}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/[0.1] text-slate-700 dark:text-slate-300 hover:bg-slate-100 text-[11px] font-semibold"
                        >
                          Deactivate
                        </button>
                      )}
                      {customerDetail.status !== "BLOCKED" && (
                        <button
                          disabled={isUpdatingStatus}
                          onClick={() => handleStatusChange("BLOCKED")}
                          className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-[11px] flex items-center gap-1 shadow-sm"
                        >
                          <Ban className="w-3.5 h-3.5" /> Block Suspicious
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Customer Accounts */}
                  <div>
                    <span className="font-bold uppercase tracking-wider text-slate-400 block mb-2">
                      Customer Bank Accounts ({customerAccounts.length})
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {customerAccounts.map((acc: any) => (
                        <div
                          key={acc.id}
                          className="p-3 rounded-xl border border-slate-200 dark:border-white/[0.08] flex justify-between items-center"
                        >
                          <div>
                            <span className="font-bold text-slate-800 dark:text-slate-200 block">
                              {acc.accountType}
                            </span>
                            <span className="font-mono text-slate-400 text-[11px]">
                              {acc.accountNumber}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="font-mono font-bold text-slate-900 dark:text-slate-100 block">
                              {formatCurrency(acc.balance)}
                            </span>
                            <StatusBadge status={acc.status} size="sm" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Customer Transactions */}
                  <div>
                    <span className="font-bold uppercase tracking-wider text-slate-400 block mb-2">
                      Recent Ledger Transactions ({customerTransactions.length})
                    </span>
                    <div className="max-h-48 overflow-y-auto border border-slate-200 dark:border-white/[0.08] rounded-xl divide-y divide-slate-100 dark:divide-white/[0.06]">
                      {customerTransactions.length === 0 ? (
                        <div className="p-4 text-center text-slate-400">No transactions recorded.</div>
                      ) : (
                        customerTransactions.map((txn: any) => (
                          <div key={txn.id} className="p-2.5 flex items-center justify-between">
                            <div>
                              <span className="font-mono font-medium text-slate-900 dark:text-slate-100 block">
                                {txn.reference}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {formatDate(txn.createdAt)} • {txn.type}
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                                {formatCurrency(txn.amount)}
                              </span>
                              <StatusBadge status={txn.status} size="sm" />
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-white/[0.08]">
                <button
                  onClick={() => setSelectedCustomerId(null)}
                  className="w-full py-2.5 rounded-xl bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 text-white text-xs font-semibold"
                >
                  Close Inspection
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
