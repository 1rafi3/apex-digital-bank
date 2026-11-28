import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency: string = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateString: string | Date): string {
  const date = typeof dateString === "string" ? new Date(dateString) : dateString;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatShortDate(dateString: string | Date): string {
  const date = typeof dateString === "string" ? new Date(dateString) : dateString;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function maskAccountNumber(accNumber: string): string {
  if (!accNumber || accNumber.length < 8) return accNumber;
  const parts = accNumber.split("-");
  if (parts.length === 2) {
    return `${parts[0]}-••••${parts[1].slice(-4)}`;
  }
  return `•••• ${accNumber.slice(-4)}`;
}

export function generateReference(prefix: "TXN" | "LOAN" | "REQ" | "BANK"): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const random = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${year}${month}${day}-${random}`;
}

export function generateAccountNumber(type: "SAVINGS" | "CURRENT" | "BUSINESS"): string {
  const prefixMap = {
    SAVINGS: "200",
    CURRENT: "100",
    BUSINESS: "300",
  };
  const prefix = prefixMap[type] || "100";
  const random = Math.floor(10000 + Math.random() * 90000);
  return `BANK-${prefix}${random}`;
}
