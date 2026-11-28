"use client";

import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useGetCustomersQuery,
  useRegisterCustomerByStaffMutation,
} from "@/store/api/apiSlice";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/common/StatusBadge";
import {
  UserPlus,
  Search,
  CheckCircle2,
  X,
  Loader2,
  AlertCircle,
} from "lucide-react";

export default function StaffCustomersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);

  const { data, isLoading } = useGetCustomersQuery({
    search: searchTerm || undefined,
    status: statusFilter !== "ALL" ? statusFilter : undefined,
  });

  const [registerCustomerMutation, { isLoading: isRegistering }] =
    useRegisterCustomerByStaffMutation();

  // Registration form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [accountType, setAccountType] = useState("SAVINGS");
  const [initialDeposit, setInitialDeposit] = useState("500");
  const [pin, setPin] = useState("1234");
  const [msg, setMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const customers = data?.customers || [];

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    setErrorMsg("");

    try {
      const res = await registerCustomerMutation({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        initialAccountType: accountType,
        initialDeposit: parseFloat(initialDeposit) || 0,
        transactionPin: pin,
      }).unwrap();

      if (res.success) {
        setMsg(`Customer ${res.customer.name} registered with account ${res.account.accountNumber}!`);
        setTimeout(() => {
          setIsRegisterOpen(false);
          setMsg("");
          setName("");
          setEmail("");
          setPhone("");
          setAddress("");
        }, 1600);
      }
    } catch (err: any) {
      setErrorMsg(err.data?.error || "Failed to register customer.");
    }
  };

  return (
    <DashboardLayout allowedRoles={["STAFF", "ADMIN"]}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
              Customer Onboarding & KYC Management
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Verify customer identities, register new accounts, and review profiles
            </p>
          </div>

          <button
            onClick={() => setIsRegisterOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white font-medium text-xs shadow-sm transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            Register Customer
          </button>
        </div>

        {/* Modal: Register Customer */}
        {isRegisterOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] rounded-2xl p-6 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    Register New Customer
                  </h3>
                  <p className="text-xs text-slate-400">
                    Official branch KYC onboarding and initial bank account creation
                  </p>
                </div>
                <button
                  onClick={() => setIsRegisterOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {msg && (
                <div className="p-3 mb-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{msg}</span>
                </div>
              )}
              {errorMsg && (
                <div className="p-3 mb-3 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">
                      Full Legal Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Marcus Aurelius"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      placeholder="customer@domain.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      placeholder="+1 (555) 000-0000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">
                      Initial Account Type
                    </label>
                    <select
                      value={accountType}
                      onChange={(e) => setAccountType(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-sm"
                    >
                      <option value="SAVINGS">Savings Account</option>
                      <option value="CURRENT">Current / Checking</option>
                      <option value="BUSINESS">Business Account</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">
                      Opening Deposit ($)
                    </label>
                    <input
                      type="number"
                      value={initialDeposit}
                      onChange={(e) => setInitialDeposit(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-sm font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1 flex justify-between">
                      <span>Transaction PIN</span>
                      <span className="text-[10px] text-[#ea6a2a]">4-Digits</span>
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      required
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-sm font-mono text-center tracking-widest"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300 mb-1">
                    Customer Verified Address
                  </label>
                  <input
                    type="text"
                    placeholder="Street, City, State, ZIP"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-300 dark:border-white/[0.1] rounded-xl text-sm"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={isRegistering}
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 text-white font-medium text-xs shadow-sm flex items-center justify-center gap-1.5"
                  >
                    {isRegistering ? <Loader2 className="w-4 h-4 animate-spin" /> : "Complete Onboarding"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsRegisterOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-white/[0.1] text-slate-700 dark:text-slate-300 text-xs font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row items-center gap-3 p-4 bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] rounded-2xl shadow-sm">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search by customer name, email, phone, or account number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-200 dark:border-white/[0.1] rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
            />
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 dark:bg-[#1c1815] border border-slate-200 dark:border-white/[0.1] rounded-xl text-xs"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active Customers</option>
              <option value="INACTIVE">Inactive</option>
              <option value="BLOCKED">Blocked</option>
            </select>
          </div>
        </div>

        {/* Customer Directory Table */}
        <div className="rounded-3xl bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 uppercase font-semibold">
                  <th className="py-3 px-4">Customer Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4">Bank Accounts</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Registered Date</th>
                  <th className="py-3 px-4 text-right">Details</th>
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
                      No matching customers found.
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
                        <div className="flex flex-col gap-1">
                          {c.accounts?.map((acc: any) => (
                            <span key={acc.id} className="font-mono text-[11px] text-[#ea6a2a]">
                              {acc.accountNumber} ({acc.accountType}): {formatCurrency(acc.balance)}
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
                          onClick={() => setSelectedCustomer(c)}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-white/[0.1] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-medium transition-colors"
                        >
                          View KYC
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal: View Customer Details */}
        {selectedCustomer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] rounded-2xl p-6 max-w-lg w-full shadow-2xl">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Customer KYC Details
                </h3>
                <button
                  onClick={() => setSelectedCustomer(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#1c1815] space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Full Name:</span>
                    <strong className="text-slate-900 dark:text-slate-100">{selectedCustomer.name}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Email:</span>
                    <span className="text-slate-900 dark:text-slate-100">{selectedCustomer.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Phone:</span>
                    <span className="text-slate-900 dark:text-slate-100">{selectedCustomer.phone || "N/A"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Address:</span>
                    <span className="text-slate-900 dark:text-slate-100 text-right max-w-xs">{selectedCustomer.address || "N/A"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">KYC Status:</span>
                    <StatusBadge status={selectedCustomer.status} size="sm" />
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    Associated Bank Accounts
                  </span>
                  {selectedCustomer.accounts?.map((acc: any) => (
                    <div
                      key={acc.id}
                      className="p-3 rounded-xl border border-slate-200 dark:border-white/[0.08] flex justify-between items-center"
                    >
                      <div>
                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                          {acc.accountType} Account
                        </div>
                        <div className="font-mono text-slate-400 text-[11px]">
                          {acc.accountNumber}
                        </div>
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

              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-white/[0.08]">
                <button
                  onClick={() => setSelectedCustomer(null)}
                  className="w-full py-2.5 rounded-xl bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 text-white text-xs font-semibold"
                >
                  Close Profile
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
