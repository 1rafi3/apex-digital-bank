"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useGetMeQuery } from "@/store/api/apiSlice";
import { setUser, setAuthLoading } from "@/store/slices/authSlice";
import { setAccountsList } from "@/store/slices/accountSlice";
import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";
import { NotificationDrawer } from "../notifications/NotificationDrawer";
import { ReceiptModal } from "../transactions/ReceiptModal";
import { TransferModal } from "../transactions/TransferModal";
import { DepositWithdrawModal } from "../transactions/DepositWithdrawModal";
import { LoanApplyModal } from "../loans/LoanApplyModal";
import { LoanRepayModal } from "../loans/LoanRepayModal";
import { Loader2 } from "lucide-react";

interface DashboardLayoutProps {
  children: React.ReactNode;
  allowedRoles?: ("ADMIN" | "STAFF" | "CUSTOMER")[];
}

export function DashboardLayout({ children, allowedRoles }: DashboardLayoutProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const user = useAppSelector((state) => state.auth.user);
  const isLoadingAuth = useAppSelector((state) => state.auth.isLoading);
  const isCollapsed = useAppSelector((state) => state.ui.isSidebarCollapsed);

  const { data, isLoading: queryLoading, isError } = useGetMeQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  useEffect(() => {
    if (data?.success && data.user) {
      dispatch(setUser(data.user));
      if (data.accounts) {
        dispatch(setAccountsList(data.accounts));
      }
    } else if (isError) {
      dispatch(setAuthLoading(false));
      router.push("/login");
    }
  }, [data, isError, dispatch, router]);

  useEffect(() => {
    if (!queryLoading && !user && isError) {
      router.push("/login");
    }
  }, [queryLoading, user, isError, router]);

  useEffect(() => {
    if (user && allowedRoles && !allowedRoles.includes(user.role)) {
      if (user.role === "ADMIN") router.push("/admin");
      else if (user.role === "STAFF") router.push("/staff");
      else router.push("/dashboard");
    }
  }, [user, allowedRoles, router]);

  if (queryLoading || (isLoadingAuth && !user)) {
    return (
      <div className="min-h-screen bg-[#f7f5f2] dark:bg-[#090807] flex flex-col items-center justify-center">
        <div className="px-5 py-4 rounded-2xl bg-white dark:bg-[#131110] shadow-2xl border border-stone-200 dark:border-white/[0.08] flex items-center gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-[#ea6a2a]" />
          <span className="text-sm font-semibold text-stone-800 dark:text-stone-200">
            Verifying Encrypted Banking Session...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f5f2] dark:bg-[#090807] text-stone-900 dark:text-stone-100 flex flex-col">
      <Sidebar />

      <div
        className={`flex flex-col flex-1 transition-all duration-300 ${
          isCollapsed ? "lg:pl-[82px]" : "lg:pl-64"
        }`}
      >
        <Navbar />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto animate-in fade-in duration-150">
          {children}
        </main>
      </div>

      <NotificationDrawer />
      <ReceiptModal />
      <TransferModal />
      <DepositWithdrawModal />
      <LoanApplyModal />
      <LoanRepayModal />
    </div>
  );
}
