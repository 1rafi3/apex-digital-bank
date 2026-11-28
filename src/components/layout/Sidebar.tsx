"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setSidebarOpen, toggleSidebarCollapsed } from "@/store/slices/uiSlice";
import { useLogoutMutation } from "@/store/api/apiSlice";
import { logoutUser } from "@/store/slices/authSlice";
import {
  LayoutDashboard,
  Wallet,
  ArrowLeftRight,
  HandCoins,
  BadgeDollarSign,
  Users,
  ShieldCheck,
  FileCheck2,
  ScrollText,
  UserPlus,
  X,
  Landmark,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  Sparkles,
} from "lucide-react";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const isSidebarOpen = useAppSelector((state) => state.ui.isSidebarOpen);
  const isCollapsed = useAppSelector((state) => state.ui.isSidebarCollapsed);
  const user = useAppSelector((state) => state.auth.user);
  const [logoutMutation] = useLogoutMutation();

  const role = user?.role || "CUSTOMER";

  const customerLinks = [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "Cards & Accounts", href: "/accounts", icon: Wallet },
    { label: "Fund Transfer", href: "/transfers", icon: ArrowLeftRight },
    { label: "Requests", href: "/requests", icon: HandCoins },
    { label: "Loan Center", href: "/loans", icon: BadgeDollarSign },
  ];

  const staffLinks = [
    { label: "Staff Console", href: "/staff", icon: LayoutDashboard },
    { label: "Onboarding & KYC", href: "/staff/customers", icon: UserPlus },
    { label: "Ledger & Fraud", href: "/staff/transactions", icon: ArrowLeftRight },
    { label: "Counter Requests", href: "/staff/requests", icon: HandCoins },
    { label: "Loan Credit Desk", href: "/staff/loans", icon: BadgeDollarSign },
  ];

  const adminLinks = [
    { label: "Executive Suite", href: "/admin", icon: LayoutDashboard },
    { label: "Customers", href: "/admin/customers", icon: Users },
    { label: "Accounts & Limits", href: "/admin/accounts", icon: Landmark },
    { label: "Loan Approvals", href: "/admin/loans", icon: FileCheck2 },
    { label: "Transactions", href: "/admin/transactions", icon: ArrowLeftRight },
    { label: "Audit Logs", href: "/admin/audit-logs", icon: ScrollText },
  ];

  const navLinks =
    role === "ADMIN" ? adminLinks : role === "STAFF" ? staffLinks : customerLinks;

  const closeSidebar = () => {
    dispatch(setSidebarOpen(false));
  };

  const handleLogout = async () => {
    try {
      await logoutMutation().unwrap();
    } catch {
      // Proceed cleanly
    }
    dispatch(logoutUser());
    router.push("/login");
  };

  return (
    <>
      {isSidebarOpen && (
        <div
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden animate-in fade-in duration-200"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 bg-white dark:bg-[#0e0c0b] border-r border-stone-200 dark:border-white/[0.07] flex flex-col transition-all duration-300 ease-in-out lg:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } ${isCollapsed ? "lg:w-[82px] w-64" : "w-64"}`}
      >
        {/* Brand Header */}
        <div
          className={`h-16 px-4 border-b border-stone-200/80 dark:border-white/[0.06] flex items-center ${
            isCollapsed ? "lg:justify-center justify-between" : "justify-between"
          }`}
        >
          <Link href="/" className="flex items-center gap-3 group" onClick={closeSidebar}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 via-teal-500 to-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 shrink-0 transition-transform group-hover:scale-105">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className={isCollapsed ? "lg:hidden block" : "block"}>
              <span className="font-extrabold text-sm tracking-tight text-stone-900 dark:text-stone-100 block leading-none">
                APEX BANK
              </span>
              <span className="text-[10px] text-[#ea6a2a] uppercase tracking-widest font-semibold font-mono mt-0.5 block">
                Obsidian Core
              </span>
            </div>
          </Link>

          <button
            onClick={closeSidebar}
            className="lg:hidden p-1.5 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-white/[0.06]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Role Status Strip */}
        {!isCollapsed && (
          <div className="px-4 py-3 border-b border-stone-100 dark:border-white/[0.05] bg-stone-50/70 dark:bg-white/[0.015]">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider">
                Active Portal
              </span>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full font-mono uppercase border ${
                  role === "ADMIN"
                    ? "bg-[#ea6a2a]/10 text-[#ea6a2a] border-[#ea6a2a]/30"
                    : role === "STAFF"
                    ? "bg-amber-500/10 text-amber-500 border-amber-500/30"
                    : "bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
                }`}
              >
                {role}
              </span>
            </div>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeSidebar}
                title={isCollapsed ? item.label : undefined}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all group ${
                  isCollapsed ? "lg:justify-center lg:px-0 lg:w-12 lg:h-12 lg:mx-auto" : ""
                } ${
                  isActive
                    ? "bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] text-white shadow-lg shadow-[#ea6a2a]/25"
                    : "text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-white/[0.05]"
                }`}
              >
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 transition-transform group-hover:scale-110 ${
                    isActive ? "text-white" : "text-stone-400 dark:text-stone-500 group-hover:text-stone-700 dark:group-hover:text-stone-200"
                  }`}
                />
                <span className={isCollapsed ? "lg:hidden block" : "block"}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Controls & Security */}
        <div className="p-3 border-t border-stone-200/80 dark:border-white/[0.06] space-y-2">
          {!isCollapsed && (
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-stone-100 to-stone-50 dark:from-[#1b1714] dark:to-[#13100e] border border-stone-200/80 dark:border-white/[0.07] text-xs">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold mb-1">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>256-Bit Atomic Vault</span>
              </div>
              <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-relaxed">
                ACID ledger protection & real-time heuristic fraud defense active.
              </p>
            </div>
          )}

          <div
            className={`flex items-center gap-1.5 ${
              isCollapsed ? "lg:flex-col" : "justify-between"
            }`}
          >
            <button
              onClick={() => dispatch(toggleSidebarCollapsed())}
              title={isCollapsed ? "Expand sidebar" : "Compact rail view"}
              className="hidden lg:flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-white/[0.06] transition-colors flex-1"
            >
              {isCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <>
                  <PanelLeftClose className="w-4 h-4" />
                  <span>Compact Rail</span>
                </>
              )}
            </button>

            <button
              onClick={handleLogout}
              title="Sign Out"
              className="flex items-center justify-center p-2.5 rounded-xl text-stone-500 dark:text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
