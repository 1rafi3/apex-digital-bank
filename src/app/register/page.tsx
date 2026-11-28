"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useRegisterMutation } from "@/store/api/apiSlice";
import { setUser } from "@/store/slices/authSlice";
import { toggleTheme } from "@/store/slices/uiSlice";
import {
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Sun,
  Moon,
  AlertCircle,
  Loader2,
  CheckCircle2,
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const theme = useAppSelector((state) => state.ui.theme);

  const [registerMutation, { isLoading }] = useRegisterMutation();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [accountType, setAccountType] = useState("SAVINGS");
  const [transactionPin, setTransactionPin] = useState("1234");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!name || !email || !password || !transactionPin) {
      setErrorMsg("Please fill out all required fields.");
      return;
    }

    if (transactionPin.length !== 4) {
      setErrorMsg("Transaction PIN must be exactly 4 digits.");
      return;
    }

    try {
      const res = await registerMutation({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
        address: address.trim() || undefined,
        initialAccountType: accountType,
        transactionPin,
      }).unwrap();

      if (res.success && res.user) {
        dispatch(setUser(res.user));
        router.push("/dashboard");
      }
    } catch (err: any) {
      setErrorMsg(err.data?.error || "Registration failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f5f2] dark:bg-[#070707] subtle-grid-bg-light dark:subtle-grid-bg flex flex-col justify-between transition-colors relative overflow-hidden">
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] opacity-55"
        style={{
          background:
            "radial-gradient(ellipse 55% 45% at 50% 0%, rgba(234, 106, 42, 0.18), transparent 80%)",
        }}
      />

      <header className="relative z-10 px-6 py-4 flex items-center justify-between border-b border-stone-200/70 dark:border-white/[0.07] bg-white/60 dark:bg-[#090807]/70 backdrop-blur-md">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 via-teal-500 to-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-extrabold text-sm tracking-tight text-stone-900 dark:text-stone-100">
            APEX DIGITAL BANK
          </span>
        </Link>

        <button
          onClick={() => dispatch(toggleTheme())}
          className="p-2.5 rounded-full bg-white dark:bg-[#171412] border border-stone-200 dark:border-white/[0.08] text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white transition-colors"
        >
          {theme === "dark" ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      <div className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6 my-6">
        <div className="w-full max-w-lg bg-white dark:bg-[#131110] border border-stone-200 dark:border-white/[0.09] rounded-3xl shadow-2xl p-6 sm:p-8 relative overflow-hidden">
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-2xl bg-[#ea6a2a]/15 text-[#ea6a2a] mx-auto flex items-center justify-center mb-3 border border-[#ea6a2a]/25">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-stone-900 dark:text-stone-100">
              Open a Digital Bank Account
            </h1>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Join thousands of individuals and businesses managing finances on Apex
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 flex items-start gap-2 text-rose-700 dark:text-rose-400 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Alex Rivera"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1">
                  Password
                </label>
                <input
                  type="password"
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  placeholder="+1 (555) 000-0000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1">
                  Account Type
                </label>
                <select
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
                >
                  <option value="SAVINGS">Savings Account (Standard)</option>
                  <option value="CURRENT">Current / Checking Account</option>
                  <option value="BUSINESS">Business Account</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1 flex justify-between">
                  <span>Transaction PIN</span>
                  <span className="text-[10px] text-stone-400">4-Digits</span>
                </label>
                <input
                  type="password"
                  maxLength={4}
                  placeholder="1234"
                  value={transactionPin}
                  onChange={(e) => setTransactionPin(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm font-mono tracking-widest text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a] text-center"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1">
                Residential Address
              </label>
              <input
                type="text"
                placeholder="Street address, City, State, ZIP"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
              />
            </div>

            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-[11px] text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Includes automatic $1,000 welcome credit for instant portal exploration!</span>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 disabled:opacity-50 text-white font-semibold text-sm transition-all shadow-lg shadow-[#ea6a2a]/25 flex items-center justify-center gap-2 mt-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  Register &amp; Create Account
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-stone-100 dark:border-white/[0.07] text-center">
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Already have an account?{" "}
              <Link href="/login" className="text-[#ea6a2a] font-semibold hover:underline">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>

      <footer className="relative z-10 py-4 text-center text-xs text-stone-400 dark:text-stone-500 border-t border-stone-200/50 dark:border-white/[0.06]">
        Apex Digital Banking System • Obsidian Core Environment
      </footer>
    </div>
  );
}
