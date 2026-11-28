"use client";

import React from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setNotificationDrawerOpen } from "@/store/slices/uiSlice";
import {
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
} from "@/store/api/apiSlice";
import { formatDate } from "@/lib/utils";
import {
  X,
  Bell,
  CheckCheck,
  ArrowDownLeft,
  ArrowUpRight,
  ShieldAlert,
  FileText,
  Info,
} from "lucide-react";

export function NotificationDrawer() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.ui.isNotificationDrawerOpen);

  const { data, isLoading } = useGetNotificationsQuery(undefined, {
    skip: !isOpen,
    pollingInterval: 15000,
  });

  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead] = useMarkAllNotificationsReadMutation();

  if (!isOpen) return null;

  const notifications = data?.notifications || [];
  const unreadCount = notifications.filter((n) => !n.read).length;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "TRANSFER_RECEIVED":
      case "DEPOSIT_APPROVED":
        return <ArrowDownLeft className="w-4 h-4 text-emerald-500" />;
      case "TRANSFER_SENT":
      case "WITHDRAWAL_APPROVED":
        return <ArrowUpRight className="w-4 h-4 text-blue-500" />;
      case "SECURITY_ALERT":
      case "WITHDRAWAL_REJECTED":
        return <ShieldAlert className="w-4 h-4 text-rose-500" />;
      case "LOAN_UPDATE":
        return <FileText className="w-4 h-4 text-amber-500" />;
      default:
        return <Info className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white dark:bg-[#131110] border-l border-stone-200 dark:border-white/[0.08] shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-5 border-b border-stone-200 dark:border-white/[0.07] flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 bg-[#ea6a2a]/15 text-[#ea6a2a] rounded-xl">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-stone-900 dark:text-stone-100 text-base">
                  Notifications
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  {unreadCount} unread alert{unreadCount !== 1 ? "s" : ""}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {unreadCount > 0 && (
                <button
                  onClick={() => markAllRead()}
                  className="text-xs font-medium text-[#ea6a2a] hover:underline flex items-center gap-1 px-2 py-1 rounded"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark all read
                </button>
              )}
              <button
                onClick={() => dispatch(setNotificationDrawerOpen(false))}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-white/[0.06] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2.5 divide-y divide-stone-100 dark:divide-white/[0.05]">
            {isLoading ? (
              <div className="py-12 text-center text-sm text-stone-400">Loading alerts...</div>
            ) : notifications.length === 0 ? (
              <div className="py-16 text-center">
                <Bell className="w-10 h-10 mx-auto text-stone-300 dark:text-stone-600 mb-3" />
                <p className="text-sm font-medium text-stone-700 dark:text-stone-300">
                  No notifications yet
                </p>
                <p className="text-xs text-stone-400 mt-1">
                  You will be notified of transfers, loan status changes, and approvals.
                </p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => !notif.read && markRead(notif.id)}
                  className={`pt-3 first:pt-0 p-3 rounded-xl transition-colors cursor-pointer ${
                    notif.read
                      ? "bg-transparent hover:bg-stone-50 dark:hover:bg-white/[0.04] opacity-80"
                      : "bg-[#ea6a2a]/10 border border-[#ea6a2a]/20"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-white dark:bg-[#1b1714] border border-stone-200/80 dark:border-white/[0.08] shrink-0 mt-0.5">
                      {getNotificationIcon(notif.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs font-semibold text-stone-900 dark:text-stone-100 truncate">
                          {notif.title}
                        </h4>
                        {!notif.read && (
                          <span className="w-2 h-2 rounded-full bg-[#ea6a2a] shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-stone-600 dark:text-stone-300 mt-1 leading-relaxed">
                        {notif.message}
                      </p>
                      <span className="text-[10px] text-stone-400 dark:text-stone-500 mt-1.5 block">
                        {formatDate(notif.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
