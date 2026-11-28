import React from "react";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  className?: string;
  size?: "sm" | "md";
}

export function StatusBadge({ status, className, size = "md" }: StatusBadgeProps) {
  const normalized = status.toUpperCase();

  let colorClasses =
    "bg-stone-100 text-stone-700 dark:bg-white/[0.06] dark:text-stone-300 border-stone-200 dark:border-white/[0.1]";

  switch (normalized) {
    case "ACTIVE":
    case "COMPLETED":
    case "APPROVED":
    case "PAID":
      colorClasses =
        "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/25";
      break;

    case "PENDING":
    case "UNDER_REVIEW":
      colorClasses =
        "bg-amber-50 text-amber-700 border-amber-200 dark:bg-[#ea6a2a]/15 dark:text-[#f48c4e] dark:border-[#ea6a2a]/30";
      break;

    case "FROZEN":
    case "SUSPENDED":
      colorClasses =
        "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/10 dark:text-sky-400 dark:border-sky-500/25";
      break;

    case "REJECTED":
    case "FAILED":
    case "BLOCKED":
    case "CLOSED":
    case "OVERDUE":
      colorClasses =
        "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/25";
      break;

    case "REVERSED":
    case "INACTIVE":
      colorClasses =
        "bg-stone-100 text-stone-600 border-stone-300 dark:bg-white/[0.05] dark:text-stone-400 dark:border-white/[0.08]";
      break;
  }

  return (
    <span
      className={cn(
        "inline-flex items-center font-medium border rounded-full font-mono tracking-wide",
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
        colorClasses,
        className
      )}
    >
      <span
        className={cn(
          "w-1.5 h-1.5 rounded-full mr-1.5",
          normalized === "ACTIVE" ||
            normalized === "COMPLETED" ||
            normalized === "APPROVED" ||
            normalized === "PAID"
            ? "bg-emerald-400"
            : normalized === "PENDING" || normalized === "UNDER_REVIEW"
            ? "bg-[#ea6a2a] animate-pulse"
            : normalized === "FROZEN"
            ? "bg-sky-400"
            : normalized === "REJECTED" || normalized === "FAILED" || normalized === "BLOCKED"
            ? "bg-rose-400"
            : "bg-stone-400"
        )}
      />
      {status.replace(/_/g, " ")}
    </span>
  );
}
