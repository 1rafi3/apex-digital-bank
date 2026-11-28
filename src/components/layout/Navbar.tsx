"use client";

import React, { useState, useRef, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  toggleSidebar,
  toggleTheme,
  toggleNotificationDrawer,
  setTransferModalOpen,
  setDepositWithdrawModalOpen,
} from "@/store/slices/uiSlice";
import { setSelectedAccountId } from "@/store/slices/accountSlice";
import { setIsApplyModalOpen } from "@/store/slices/loanSlice";
import { useLogoutMutation, useGetNotificationsQuery, apiSlice } from "@/store/api/apiSlice";
import { logoutUser } from "@/store/slices/authSlice";
import { formatCurrency } from "@/lib/utils";
import {
  Menu,
  Sun,
  Moon,
  Bell,
  ChevronDown,
  LogOut,
  Wallet,
  Check,
  Search,
  RotateCw,
  ArrowLeftRight,
  HandCoins,
  BadgeDollarSign,
} from "lucide-react";
import { useRouter } from "next/navigation";

export function Navbar() {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const theme = useAppSelector((state) => state.ui.theme);
  const user = useAppSelector((state) => state.auth.user);
  const accounts = useAppSelector((state) => state.account.accounts);
  const selectedAccountId = useAppSelector((state) => state.account.selectedAccountId);

  const { data: notifData, isFetching: isRefreshingNotifs } = useGetNotificationsQuery(undefined, {
    pollingInterval: 20000,
  });

  const [logoutMutation] = useLogoutMutation();

  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const accountDropdownRef = useRef<HTMLDivElement>(null);
  const userDropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const unreadCount = notifData?.notifications?.filter((n) => !n.read).length || 0;
  const activeAccount = accounts.find((a) => a.id === selectedAccountId) || accounts[0];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (accountDropdownRef.current && !accountDropdownRef.current.contains(event.target as Node)) {
        setIsAccountDropdownOpen(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setIsUserDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleRefresh = () => {
    setIsSyncing(true);
    dispatch(
      apiSlice.util.invalidateTags([
        "User",
        "Account",
        "Transaction",
        "Request",
        "Loan",
        "Notification",
        "Analytics",
      ])
    );
    setTimeout(() => setIsSyncing(false), 600);
  };

  const handleLogout = async () => {
    try {
      await logoutMutation().unwrap();
    } catch {
      // Continue client cleanup
    }
    dispatch(logoutUser());
    router.push("/login");
  };

  const quickCommands =
    user?.role === "ADMIN"
      ? [
          { label: "Executive Analytics", href: "/admin" },
          { label: "Customer Directory", href: "/admin/customers" },
          { label: "Bank Accounts & Limits", href: "/admin/accounts" },
          { label: "Loan Approvals Queue", href: "/admin/loans" },
          { label: "Transaction Monitor", href: "/admin/transactions" },
          { label: "Security Audit Logs", href: "/admin/audit-logs" },
        ]
      : user?.role === "STAFF"
      ? [
          { label: "Staff Console", href: "/staff" },
          { label: "Customer Onboarding", href: "/staff/customers" },
          { label: "Transactions & Fraud", href: "/staff/transactions" },
          { label: "Deposit/Withdraw Approvals", href: "/staff/requests" },
          { label: "Loan Assistance", href: "/staff/loans" },
        ]
      : [
          { label: "Dashboard Overview", href: "/dashboard" },
          { label: "My Cards & Accounts", href: "/accounts" },
          { label: "Send / Transfer Money", action: () => dispatch(setTransferModalOpen(true)), icon: ArrowLeftRight },
          { label: "Deposit / Cash Request", action: () => dispatch(setDepositWithdrawModalOpen(true)), icon: HandCoins },
          { label: "Apply for a Loan", action: () => dispatch(setIsApplyModalOpen(true)), icon: BadgeDollarSign },
        ];

  const filteredCommands = quickCommands.filter((c) =>
    c.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const userHandle = `@${(user?.email?.split("@")[0] || "member").toLowerCase()}`;

  return (
    <header className="sticky top-0 z-30 h-[72px] bg-[#f7f5f2]/90 dark:bg-[#090807]/85 backdrop-blur-xl border-b border-stone-200/80 dark:border-white/[0.06] transition-colors">
      <div className="h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        {/* Left: Mobile Drawer Trigger + Command Search Pill */}
        <div className="flex items-center gap-3 flex-1 max-w-md">
          <button
            onClick={() => dispatch(toggleSidebar())}
            className="lg:hidden p-2.5 rounded-2xl text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white bg-white dark:bg-[#171412] border border-stone-200 dark:border-white/[0.08]"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Search Pill Bar (matching Image 1) */}
          <div className="relative flex-1" ref={searchRef}>
            <div className="flex items-center gap-2.5 bg-white dark:bg-[#151210] border border-stone-200/90 dark:border-white/[0.07] focus-within:border-[#ea6a2a]/60 rounded-2xl px-3.5 py-2 transition-all shadow-sm dark:shadow-none">
              <Search className="w-4 h-4 text-stone-400 shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onFocus={() => setIsSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchFocused(true);
                }}
                placeholder="Search"
                className="w-full bg-transparent text-xs text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none"
              />
              <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-lg bg-stone-100 dark:bg-white/[0.06] border border-stone-200/80 dark:border-white/[0.08] text-[10px] font-mono font-semibold text-stone-500 dark:text-stone-400 shrink-0">
                ⌘ + K
              </kbd>
            </div>

            {isSearchFocused && (
              <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-[#161311] border border-stone-200 dark:border-white/[0.1] rounded-2xl shadow-2xl py-2 z-50 overflow-hidden">
                <div className="px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                  Quick Navigation & Actions
                </div>
                {filteredCommands.length === 0 ? (
                  <div className="px-4 py-3 text-xs text-stone-400">No matching portal commands.</div>
                ) : (
                  filteredCommands.map((cmd: any) => (
                    <button
                      key={cmd.label}
                      onClick={() => {
                        setIsSearchFocused(false);
                        setSearchQuery("");
                        if (cmd.action) cmd.action();
                        else if (cmd.href) router.push(cmd.href);
                      }}
                      className="w-full px-4 py-2.5 text-left text-xs font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-white/[0.06] hover:text-[#ea6a2a] flex items-center justify-between transition-colors"
                    >
                      <span>{cmd.label}</span>
                      <span className="text-[10px] font-mono text-stone-400">↵</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Center / Customer Quick Account Switcher */}
        {user?.role === "CUSTOMER" && accounts.length > 0 && (
          <div className="relative hidden md:block" ref={accountDropdownRef}>
            <button
              onClick={() => setIsAccountDropdownOpen(!isAccountDropdownOpen)}
              className="flex items-center gap-2.5 px-3 py-1.5 bg-white dark:bg-[#151210] hover:bg-stone-50 dark:hover:bg-[#1c1815] rounded-2xl border border-stone-200/90 dark:border-white/[0.08] transition-colors text-left"
            >
              <div className="p-1.5 rounded-xl bg-[#ea6a2a]/15 text-[#ea6a2a]">
                <Wallet className="w-3.5 h-3.5" />
              </div>
              <div>
                <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider block leading-tight">
                  {activeAccount?.accountType} • {activeAccount?.accountNumber}
                </span>
                <span className="text-xs font-bold font-mono text-stone-900 dark:text-stone-100">
                  {formatCurrency(activeAccount?.balance || 0)}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-stone-400 ml-1" />
            </button>

            {isAccountDropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-[#161311] border border-stone-200 dark:border-white/[0.1] rounded-2xl shadow-2xl py-2 z-50">
                <div className="px-3.5 py-2 border-b border-stone-100 dark:border-white/[0.07] text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                  Switch Active Account
                </div>
                {accounts.map((acc) => (
                  <button
                    key={acc.id}
                    onClick={() => {
                      dispatch(setSelectedAccountId(acc.id));
                      setIsAccountDropdownOpen(false);
                    }}
                    className={`w-full px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-stone-50 dark:hover:bg-white/[0.05] transition-colors ${
                      acc.id === activeAccount?.id
                        ? "bg-[#ea6a2a]/10 text-[#ea6a2a]"
                        : "text-stone-700 dark:text-stone-300"
                    }`}
                  >
                    <div>
                      <div className="text-xs font-semibold">{acc.accountType} Account</div>
                      <div className="text-[11px] text-stone-400 font-mono">{acc.accountNumber}</div>
                    </div>
                    <div className="text-right flex items-center gap-2">
                      <span className="text-xs font-bold font-mono">{formatCurrency(acc.balance)}</span>
                      {acc.id === activeAccount?.id && <Check className="w-4 h-4 text-[#ea6a2a]" />}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Right Icon Pill Cluster (matching Image 1) */}
        <div className="flex items-center gap-2">
          {/* Refresh / Sync */}
          <button
            onClick={handleRefresh}
            title="Sync ledger state"
            className="p-2.5 rounded-full bg-white dark:bg-[#171412] border border-stone-200/80 dark:border-white/[0.08] text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white transition-colors"
          >
            <RotateCw
              className={`w-4 h-4 ${isSyncing || isRefreshingNotifs ? "animate-spin text-[#ea6a2a]" : ""}`}
            />
          </button>

          {/* Notifications Bell */}
          <button
            onClick={() => dispatch(toggleNotificationDrawer())}
            title="Notifications"
            className="relative p-2.5 rounded-full bg-white dark:bg-[#171412] border border-stone-200/80 dark:border-white/[0.08] text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#ea6a2a] ring-2 ring-white dark:ring-[#171412]" />
            )}
          </button>

          {/* Dark / Light Theme Toggle */}
          <button
            onClick={() => dispatch(toggleTheme())}
            title="Toggle appearance"
            className="p-2.5 rounded-full bg-white dark:bg-[#171412] border border-stone-200/80 dark:border-white/[0.08] text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white transition-colors"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          {/* User Profile Pill */}
          <div className="relative pl-1" ref={userDropdownRef}>
            <button
              onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
              className="flex items-center gap-2.5 p-1 pr-2.5 rounded-full bg-white dark:bg-[#171412] border border-stone-200/80 dark:border-white/[0.08] hover:border-[#ea6a2a]/40 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#ea6a2a] to-amber-400 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                {user?.name?.charAt(0) || "U"}
              </div>
              <div className="hidden sm:block text-left">
                <span className="text-xs font-semibold text-stone-900 dark:text-stone-100 block leading-tight">
                  {user?.name || "Member"}
                </span>
                <span className="text-[10px] text-stone-400 font-mono block leading-tight">
                  {userHandle}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
            </button>

            {isUserDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#161311] border border-stone-200 dark:border-white/[0.1] rounded-2xl shadow-2xl py-2 z-50">
                <div className="px-4 py-2.5 border-b border-stone-100 dark:border-white/[0.07]">
                  <p className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                    {user?.name}
                  </p>
                  <p className="text-[11px] text-stone-400 truncate">{user?.email}</p>
                  <span className="inline-block mt-1 text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-[#ea6a2a]/15 text-[#ea6a2a]">
                    {user?.role}
                  </span>
                </div>

                <button
                  onClick={handleLogout}
                  className="w-full px-4 py-2.5 text-left text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-2 transition-colors font-medium mt-1"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
