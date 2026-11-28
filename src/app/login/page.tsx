"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useLoginMutation, useVerify2FAMutation } from "@/store/api/apiSlice";
import { setUser, setRequires2FA, logoutUser } from "@/store/slices/authSlice";
import { toggleTheme } from "@/store/slices/uiSlice";
import {
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Sun,
  Moon,
  AlertCircle,
  Loader2,
  KeyRound,
  ArrowLeft,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const theme = useAppSelector((state) => state.ui.theme);
  const requires2FA = useAppSelector((state) => state.auth.requires2FA);
  const pending2FAEmail = useAppSelector((state) => state.auth.pending2FAEmail);

  const [loginMutation, { isLoading: isLoginLoading }] = useLoginMutation();
  const [verify2FAMutation, { isLoading: is2FALoading }] = useVerify2FAMutation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [twoFactorPin, setTwoFactorPin] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleQuickLogin = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword("Password123!");
    setErrorMsg("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    try {
      const res = await loginMutation({
        email: email.trim(),
        password,
      }).unwrap();

      if (res.requires2FA) {
        dispatch(setRequires2FA({ email: email.trim() }));
      } else if (res.success && res.user) {
        dispatch(setUser(res.user));
        redirectByRole(res.user.role);
      }
    } catch (err: any) {
      setErrorMsg(err.data?.error || "Login failed. Please check credentials.");
    }
  };

  const handle2FASubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const targetEmail = (pending2FAEmail || email).trim();
    if (!targetEmail) {
      setErrorMsg("Email session lost. Please return to login.");
      return;
    }

    try {
      const res = await verify2FAMutation({
        email: targetEmail,
        pin: twoFactorPin.trim(),
      }).unwrap();

      if (res.success && res.user) {
        dispatch(setUser(res.user));
        redirectByRole(res.user.role);
      }
    } catch (err: any) {
      setErrorMsg(err.data?.error || "Invalid 2FA verification PIN.");
    }
  };

  const redirectByRole = (role: string) => {
    if (role === "ADMIN") router.push("/admin");
    else if (role === "STAFF") router.push("/staff");
    else router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#f7f5f2] dark:bg-[#070707] subtle-grid-bg-light dark:subtle-grid-bg flex flex-col justify-between transition-colors relative overflow-hidden">
      {/* Ambient Radial Spotlight */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] opacity-60"
        style={{
          background:
            "radial-gradient(ellipse 55% 45% at 50% 0%, rgba(234, 106, 42, 0.2), transparent 80%)",
        }}
      />

      {/* Top Navbar */}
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

      {/* Main Form Center */}
      <div className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6 my-6">
        <div className="w-full max-w-md bg-white dark:bg-[#131110] border border-stone-200 dark:border-white/[0.09] rounded-3xl shadow-2xl p-6 sm:p-8 relative overflow-hidden">
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-48 h-48 rounded-full blur-3xl opacity-25"
            style={{ background: "#ea6a2a" }}
          />

          {/* Header */}
          <div className="text-center mb-6 relative">
            <div className="w-12 h-12 rounded-2xl bg-[#ea6a2a]/15 text-[#ea6a2a] mx-auto flex items-center justify-center mb-3 border border-[#ea6a2a]/25">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-stone-900 dark:text-stone-100">
              {requires2FA ? "Two-Factor Verification" : "Secure Banking Sign In"}
            </h1>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              {requires2FA
                ? `Enter the 4-digit code sent for ${pending2FAEmail || email}`
                : "Access your Obsidian Digital Banking Workspace"}
            </p>
          </div>

          {/* Quick Demo Switcher Bar */}
          {!requires2FA && (
            <div className="mb-6 p-3 rounded-2xl bg-stone-50 dark:bg-[#1a1714] border border-stone-200/80 dark:border-white/[0.06]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-2 text-center">
                Demo Credentials Quick-Select
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleQuickLogin("admin@bank.com")}
                  className={`py-2 px-2 rounded-xl border text-[11px] font-semibold transition-all text-center ${
                    email === "admin@bank.com"
                      ? "bg-[#ea6a2a] text-white border-[#ea6a2a] shadow-md"
                      : "bg-white dark:bg-[#231e1a] text-stone-700 dark:text-stone-300 border-stone-200 dark:border-white/[0.08] hover:border-[#ea6a2a]/50"
                  }`}
                >
                  Admin
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin("staff@bank.com")}
                  className={`py-2 px-2 rounded-xl border text-[11px] font-semibold transition-all text-center ${
                    email === "staff@bank.com"
                      ? "bg-[#ea6a2a] text-white border-[#ea6a2a] shadow-md"
                      : "bg-white dark:bg-[#231e1a] text-stone-700 dark:text-stone-300 border-stone-200 dark:border-white/[0.08] hover:border-[#ea6a2a]/50"
                  }`}
                >
                  Bank Staff
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin("customer@bank.com")}
                  className={`py-2 px-2 rounded-xl border text-[11px] font-semibold transition-all text-center ${
                    email === "customer@bank.com"
                      ? "bg-emerald-600 text-white border-emerald-500 shadow-md"
                      : "bg-white dark:bg-[#231e1a] text-stone-700 dark:text-stone-300 border-stone-200 dark:border-white/[0.08] hover:border-emerald-500/50"
                  }`}
                >
                  Customer
                </button>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 flex items-start gap-2 text-rose-700 dark:text-rose-400 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {requires2FA ? (
            <form onSubmit={handle2FASubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1.5 flex items-center justify-between">
                  <span>Enter 4-Digit Security PIN</span>
                  <span className="text-[11px] text-[#ea6a2a] font-normal">
                    Demo default: 1234
                  </span>
                </label>
                <input
                  type="password"
                  maxLength={4}
                  autoFocus
                  placeholder="••••"
                  value={twoFactorPin}
                  onChange={(e) => setTwoFactorPin(e.target.value)}
                  required
                  className="w-full px-3.5 py-3 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-2xl text-lg font-mono tracking-widest text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a] text-center"
                />
              </div>

              <button
                type="submit"
                disabled={is2FALoading}
                className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 disabled:opacity-50 text-white font-semibold text-sm transition-all shadow-lg shadow-[#ea6a2a]/25 flex items-center justify-center gap-2"
              >
                {is2FALoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Verifying PIN...
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" />
                    Verify &amp; Access Portal
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  dispatch(logoutUser());
                  setTwoFactorPin("");
                  setErrorMsg("");
                }}
                className="w-full py-2 text-xs text-stone-500 hover:text-stone-900 dark:hover:text-stone-200 transition-colors inline-flex items-center justify-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Sign In
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase mb-1.5">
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

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 uppercase">
                    Password
                  </label>
                  <span className="text-[11px] text-stone-400">Default: Password123!</span>
                </div>
                <input
                  type="password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-stone-50 dark:bg-[#1c1815] border border-stone-300 dark:border-white/[0.1] rounded-xl text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#ea6a2a]"
                />
              </div>

              <button
                type="submit"
                disabled={isLoginLoading}
                className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] hover:brightness-110 disabled:opacity-50 text-white font-semibold text-sm transition-all shadow-lg shadow-[#ea6a2a]/25 flex items-center justify-center gap-2"
              >
                {isLoginLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Authenticating...
                  </>
                ) : (
                  <>
                    Sign In to Portal
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="mt-6 pt-4 border-t border-stone-100 dark:border-white/[0.07] text-center">
            <p className="text-xs text-stone-500 dark:text-stone-400">
              New Customer?{" "}
              <Link
                href="/register"
                className="text-[#ea6a2a] font-semibold hover:underline"
              >
                Open an Account
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 py-4 text-center text-xs text-stone-400 dark:text-stone-500 border-t border-stone-200/50 dark:border-white/[0.06]">
        Apex Digital Banking System • Obsidian Core Environment
      </footer>
    </div>
  );
}
