"use client";

import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetAuditLogsQuery } from "@/store/api/apiSlice";
import { formatDate } from "@/lib/utils";

export default function AdminAuditLogsPage() {
  const { data, isLoading } = useGetAuditLogsQuery({ limit: 50 });
  const logs = data?.logs || [];

  return (
    <DashboardLayout allowedRoles={["ADMIN"]}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Security & Compliance Audit Trail
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Immutable system logs documenting administrative authorizations, security changes, and ledger state alterations
          </p>
        </div>

        {/* Logs Table */}
        <div className="rounded-3xl bg-white dark:bg-[#131110] border border-slate-200 dark:border-white/[0.08] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 uppercase font-semibold">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Action Code</th>
                  <th className="py-3 px-4">User / Operator</th>
                  <th className="py-3 px-4">Action Details</th>
                  <th className="py-3 px-4 text-right">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      Loading audit events...
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      No audit events logged.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => {
                    const isSensitive =
                      log.action.includes("BLOCKED") ||
                      log.action.includes("FROZEN") ||
                      log.action.includes("FLAGGED") ||
                      log.action.includes("REJECTED");

                    return (
                      <tr
                        key={log.id}
                        className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                          isSensitive ? "bg-amber-50/30 dark:bg-amber-950/20" : ""
                        }`}
                      >
                        <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                          {formatDate(log.createdAt)}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded font-bold text-[11px] ${
                              isSensitive
                                ? "bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800"
                                : "bg-slate-100 dark:bg-[#1c1815] text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-sans font-medium text-slate-900 dark:text-slate-100">
                          {log.user ? `${log.user.name} (${log.user.email})` : "SYSTEM"}
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-400 max-w-md truncate">
                          {log.details}
                        </td>
                        <td className="py-3 px-4 text-right text-slate-400 font-mono text-[11px]">
                          {log.ipAddress || "127.0.0.1"}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
