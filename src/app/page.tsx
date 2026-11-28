"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useGetMeQuery } from "@/store/api/apiSlice";
import {
  ShieldCheck,
  ArrowUpRight,
  Play,
  Sparkles,
  Check,
  ChevronDown,
  CreditCard,
  Activity,
  Lock,
  Layers,
} from "lucide-react";

const FAQS = [
  {
    q: "How do I test the Admin, Bank Staff, and Customer portals?",
    a: "Click Launch Banking Portals or Sign In, then use the 1-click Demo Credentials Quick-Select bar on the login screen. Use Password123! and default 2FA / security PIN 1234.",
  },
  {
    q: "How are fund transfers guaranteed against partial failures?",
    a: "Every transfer executes inside an atomic database transaction that validates account status, single/daily transfer limits, PIN hash, and balance sufficiency before updating sender and receiver ledgers simultaneously.",
  },
  {
    q: "What heuristic fraud protections monitor transactions?",
    a: "Our built-in risk engine checks single transaction ratio (>= 85% of account balance), transaction velocity (>= 3 transfers in 15 minutes), and rolling 24-hour outflow volume (>= 90%), flagging anomalies for Staff & Admin review.",
  },
  {
    q: "Can customers export official PDF receipts and account statements?",
    a: "Yes. Customers can generate cryptographically formatted PDF electronic transaction receipts from any transfer or export full PDF/CSV account statements directly from the Cards & Accounts center.",
  },
];

export default function HomePage() {
  const router = useRouter();
  const { data } = useGetMeQuery();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    if (data?.success && data.user) {
      if (data.user.role === "ADMIN") router.push("/admin");
      else if (data.user.role === "STAFF") router.push("/staff");
      else router.push("/dashboard");
    }
  }, [data, router]);

  return (
    <div className="min-h-screen bg-[#070707] text-stone-100 subtle-grid-bg relative overflow-x-hidden selection:bg-[#ea6a2a] selection:text-white">
      {/* Ambient Radial Glows */}
      <div
        className="pointer-events-none fixed inset-x-0 -top-40 h-[520px] opacity-55"
        style={{
          background:
            "radial-gradient(ellipse 65% 55% at 50% 0%, rgba(234, 106, 42, 0.22), rgba(255,255,255,0.03) 55%, transparent 100%)",
        }}
      />

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#070707]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 via-teal-500 to-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="font-bold text-sm tracking-tight text-white">
              APEX <span className="text-stone-400 font-normal">BANK</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-stone-400">
            <a href="#capabilities" className="hover:text-white transition-colors">
              Capabilities
            </a>
            <a href="#metrics" className="hover:text-white transition-colors">
              Integrity
            </a>
            <a href="#tiers" className="hover:text-white transition-colors">
              Account Tiers
            </a>
            <a href="#faq" className="hover:text-white transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="px-4 py-2 rounded-full text-xs font-medium text-stone-300 hover:text-white hover:bg-white/[0.06] transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-white text-black hover:bg-stone-200 transition-all shadow-md"
            >
              Open Account
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section (Inspired by Image 2) */}
      <section className="relative max-w-7xl mx-auto px-6 pt-20 pb-24 lg:pt-28 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-8 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.05] border border-white/[0.1] text-stone-300 text-[11px] font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Obsidian Core Banking v2.4 • Live Demo Ready
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.06]">
              Modern Core Banking.{" "}
              <span className="bg-gradient-to-r from-white via-[#f48c4e] to-[#ea6a2a] bg-clip-text text-transparent">
                Atomic Integrity.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-stone-400 max-w-xl leading-relaxed">
              An enterprise commercial banking ecosystem engineered with real-time atomic fund transfers,
              heuristic fraud defense, loan amortization workflows, and dedicated portals for Executive Admins,
              Bank Staff, and Customers.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white text-black hover:bg-stone-200 font-semibold text-xs sm:text-sm transition-all shadow-xl shadow-white/5"
              >
                Launch Banking Portals
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.12] text-stone-200 font-semibold text-xs sm:text-sm transition-all"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Create Demo Account
              </Link>
            </div>
          </div>

          {/* Geometric 4-Point Sparkle Accent (Inspired by Image 2) */}
          <div className="hidden lg:flex lg:col-span-4 justify-center items-center relative">
            <div className="relative w-64 h-64 flex items-center justify-center">
              <div
                className="absolute inset-0 rounded-full blur-3xl opacity-30"
                style={{ background: "radial-gradient(circle, #ea6a2a 0%, transparent 70%)" }}
              />
              <svg viewBox="0 0 200 200" className="w-48 h-48 text-white/80 drop-shadow-[0_0_25px_rgba(255,255,255,0.15)]">
                <defs>
                  <linearGradient id="starGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="55%" stopColor="#a8a29e" />
                    <stop offset="100%" stopColor="#ea6a2a" />
                  </linearGradient>
                </defs>
                <path
                  d="M100 10 C105 65, 135 95, 190 100 C135 105, 105 135, 100 190 C95 135, 65 105, 10 100 C65 95, 95 65, 100 10 Z"
                  fill="none"
                  stroke="url(#starGrad)"
                  strokeWidth="2.5"
                />
                <path
                  d="M155 25 C157 42, 165 50, 182 52 C165 54, 157 62, 155 79 C153 62, 145 54, 128 52 C145 50, 153 42, 155 25 Z"
                  fill="none"
                  stroke="rgba(255,255,255,0.45)"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Compliance & Security Trust Strip */}
        <div className="mt-20 pt-8 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-6 text-stone-500 text-xs font-mono tracking-wider uppercase">
          <span className="flex items-center gap-2 hover:text-stone-300 transition-colors">
            <ShieldCheck className="w-4 h-4 text-emerald-400" /> PCI-DSS Level 1
          </span>
          <span className="hover:text-stone-300 transition-colors">SOC2 Type II</span>
          <span className="hover:text-stone-300 transition-colors">ISO/IEC 27001</span>
          <span className="hover:text-stone-300 transition-colors">AES-256 Encrypted</span>
          <span className="hover:text-stone-300 transition-colors">ACID Ledger</span>
          <span className="hover:text-stone-300 transition-colors">JWT + 2FA Guard</span>
        </div>
      </section>

      {/* Bento Capabilities Showcase (Image 2 Layout + Image 1 Visual Widgets) */}
      <section id="capabilities" className="max-w-7xl mx-auto px-6 py-20 border-t border-white/[0.07]">
        <div className="mb-12">
          <span className="text-[11px] font-mono uppercase tracking-widest text-[#ea6a2a]">
            ● Core Architecture
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-2">
            Banking Engine That Delivers Real Integrity
          </h2>
          <p className="text-xs sm:text-sm text-stone-400 mt-2 max-w-xl">
            Every workflow mirrors real commercial banking infrastructure — from virtual account cards to real-time risk flagging.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Bento 1: Stacked Virtual Cards */}
          <div className="rounded-3xl bg-[#110f0d] border border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between overflow-hidden relative group">
            <div className="copper-glow-panel rounded-2xl p-5 border border-white/[0.08] mb-6 relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold text-stone-300">My Cards</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-stone-200">+ Add new</span>
              </div>
              <div className="bg-[#131110]/95 border border-white/[0.1] rounded-2xl p-4 shadow-xl">
                <div className="flex justify-between items-center mb-5">
                  <span className="text-xs font-bold tracking-widest text-white">VISA</span>
                  <div className="w-7 h-5 rounded bg-gradient-to-br from-stone-300 to-stone-500 opacity-80" />
                </div>
                <div className="flex items-end justify-between">
                  <div>
                    <span className="text-[10px] text-stone-400 block">Balance</span>
                    <span className="text-lg font-bold font-mono text-white">$48,250.00</span>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
                    ↑ 3.52%
                  </span>
                </div>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-white font-semibold text-base">
                <CreditCard className="w-4 h-4 text-[#ea6a2a]" />
                Multi-Account & Card Vault
              </div>
              <p className="text-xs text-stone-400 mt-1.5 leading-relaxed">
                Switch effortlessly between Savings, Checking, and Commercial Business accounts with instant card switching and limit enforcement.
              </p>
            </div>
          </div>

          {/* Bento 2: Real-Time Analytics */}
          <div className="rounded-3xl bg-[#110f0d] border border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between">
            <div className="rounded-2xl bg-[#161311] border border-white/[0.06] p-5 mb-6">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-[10px] text-stone-400 uppercase font-mono">Total Cashflow</span>
                  <div className="text-xl font-bold font-mono text-white">$124,890.00</div>
                </div>
                <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                  ↑ +12.4%
                </span>
              </div>
              <svg viewBox="0 0 300 80" className="w-full h-20">
                <defs>
                  <linearGradient id="heroChartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ea6a2a" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#ea6a2a" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 65 Q35 55, 65 40 T130 48 T195 25 T250 32 T300 12 L300 80 L0 80 Z"
                  fill="url(#heroChartGrad)"
                />
                <path
                  d="M0 65 Q35 55, 65 40 T130 48 T195 25 T250 32 T300 12"
                  fill="none"
                  stroke="#ea6a2a"
                  strokeWidth="2.5"
                />
                <circle cx="195" cy="25" r="4.5" fill="#ffffff" stroke="#ea6a2a" strokeWidth="2.5" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2 text-white font-semibold text-base">
                <Activity className="w-4 h-4 text-emerald-400" />
                Live Ledger & Cashflow Telemetry
              </div>
              <p className="text-xs text-stone-400 mt-1.5 leading-relaxed">
                Track inflow/outflow trends, loan amortization schedules, and bank-wide treasury metrics across dynamic timeframes.
              </p>
            </div>
          </div>

          {/* Bento 3: Heuristic Fraud Guard */}
          <div className="rounded-3xl bg-[#110f0d] border border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between">
            <div className="rounded-2xl bg-[#161311] border border-white/[0.06] p-5 mb-6 space-y-2.5">
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.05]">
                <span className="text-xs text-stone-300">Single Txn Ratio &gt;= 85%</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#ea6a2a]/20 text-[#f48c4e]">
                  MONITORED
                </span>
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.05]">
                <span className="text-xs text-stone-300">15-Min Velocity Guard</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
                  ACTIVE
                </span>
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.05]">
                <span className="text-xs text-stone-300">2FA PIN Authorization</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
                  ENFORCED
                </span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 text-white font-semibold text-base">
                <Lock className="w-4 h-4 text-[#ea6a2a]" />
                Automated Heuristic Fraud Defense
              </div>
              <p className="text-xs text-stone-400 mt-1.5 leading-relaxed">
                Suspicious high-ratio transfers and burst velocity patterns are automatically flagged into Staff & Admin audit queues.
              </p>
            </div>
          </div>

          {/* Bento 4: Role Portals */}
          <div className="rounded-3xl bg-[#110f0d] border border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between">
            <div className="rounded-2xl bg-[#161311] border border-white/[0.06] p-5 mb-6 flex flex-wrap gap-2.5 items-center justify-center min-h-[154px]">
              <span className="px-4 py-2 rounded-full bg-white text-black text-xs font-bold shadow-lg -rotate-2">
                Admin Executive
              </span>
              <span className="px-4 py-2 rounded-full bg-gradient-to-r from-[#ea6a2a] to-[#d95d24] text-white text-xs font-bold shadow-lg rotate-2">
                Bank Staff Desk
              </span>
              <span className="px-4 py-2 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold -rotate-1">
                Customer Portal
              </span>
              <span className="px-4 py-2 rounded-full bg-white/[0.06] border border-white/[0.1] text-stone-300 text-xs font-mono">
                PDF Statements &amp; Receipts
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2 text-white font-semibold text-base">
                <Layers className="w-4 h-4 text-emerald-400" />
                3 Dedicated Role Workflows
              </div>
              <p className="text-xs text-stone-400 mt-1.5 leading-relaxed">
                Role-gated interfaces tailored for Customer self-service, Staff KYC & counter approvals, and Admin executive control.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Proven Metrics Section (Inspired by Image 2's angled metric blocks) */}
      <section id="metrics" className="max-w-7xl mx-auto px-6 py-20 border-t border-white/[0.07]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <span className="text-[11px] font-mono uppercase tracking-widest text-[#ea6a2a]">
              ● Performance Metrics
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mt-2">
              Proven Financial Results You Can Trust
            </h2>
            <p className="text-xs sm:text-sm text-stone-400 mt-3 leading-relaxed">
              Built on strict SQLite/Prisma transactional ACID guarantees with sub-second UI reactivity via Redux Toolkit & RTK Query.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-4 sm:gap-5">
            <div className="p-6 rounded-3xl bg-[#131110] border border-white/[0.08] transform hover:-translate-y-1 transition-all">
              <div className="text-3xl sm:text-4xl font-extrabold text-white font-mono">99.99%</div>
              <div className="text-xs text-stone-400 mt-1">Atomic Ledger Consistency</div>
            </div>
            <div className="p-6 rounded-3xl bg-[#131110] border border-[#ea6a2a]/30 copper-glow-panel transform hover:-translate-y-1 transition-all">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#f48c4e] font-mono">3 Roles</div>
              <div className="text-xs text-stone-300 mt-1">Admin • Staff • Customer</div>
            </div>
            <div className="p-6 rounded-3xl bg-[#131110] border border-white/[0.08] transform hover:-translate-y-1 transition-all">
              <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400 font-mono">&lt;45ms</div>
              <div className="text-xs text-stone-400 mt-1">Intra-Bank Settlement Speed</div>
            </div>
            <div className="p-6 rounded-3xl bg-[#131110] border border-white/[0.08] transform hover:-translate-y-1 transition-all">
              <div className="text-3xl sm:text-4xl font-extrabold text-white font-mono">100%</div>
              <div className="text-xs text-stone-400 mt-1">Audit Trail &amp; PDF Receipts</div>
            </div>
          </div>
        </div>
      </section>

      {/* Account Tiers Section (Image 2's 3-column with bright white center card!) */}
      <section id="tiers" className="max-w-7xl mx-auto px-6 py-20 border-t border-white/[0.07]">
        <div className="mb-12">
          <span className="text-[11px] font-mono uppercase tracking-widest text-[#ea6a2a]">
            ● Account Tiers
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-2">
            Flexible Accounts for Every Need
          </h2>
          <p className="text-xs sm:text-sm text-stone-400 mt-2">
            Every registered customer receives an instant $1,000 demo welcome credit to explore transfers and loans.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {/* Tier 1 */}
          <div className="rounded-3xl bg-[#110f0d] border border-white/[0.08] p-7 flex flex-col justify-between">
            <div>
              <span className="text-xs font-mono uppercase text-stone-400">Personal Savings</span>
              <div className="text-4xl font-extrabold text-white mt-3 font-mono">
                $0<span className="text-xs font-normal text-stone-500"> / month</span>
              </div>
              <p className="text-xs text-stone-400 mt-2">Ideal for everyday savings &amp; yield tracking.</p>
              <ul className="mt-6 space-y-2.5 text-xs text-stone-300">
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400" /> $1,000 Welcome Credit</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400" /> Instant Atomic Transfers</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400" /> PDF Electronic Receipts</li>
              </ul>
            </div>
            <Link
              href="/register"
              className="mt-8 w-full py-3 rounded-full border border-white/[0.15] hover:bg-white/[0.07] text-center text-xs font-semibold text-white transition-colors"
            >
              Open Savings Account
            </Link>
          </div>

          {/* Tier 2 — Highlighted White Card (matching Image 2) */}
          <div className="rounded-3xl bg-white text-stone-950 p-7 flex flex-col justify-between shadow-2xl shadow-white/10 ring-1 ring-white">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase font-bold text-[#ea6a2a]">Checking Pro</span>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-stone-950 text-white">
                  MOST POPULAR
                </span>
              </div>
              <div className="text-4xl font-extrabold text-stone-950 mt-3 font-mono">
                $0<span className="text-xs font-normal text-stone-500"> / demo</span>
              </div>
              <p className="text-xs text-stone-600 mt-2">Full multi-account switching, loans &amp; analytics.</p>
              <ul className="mt-6 space-y-2.5 text-xs text-stone-700 font-medium">
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-[#ea6a2a]" /> Multi-Account Card Deck</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-[#ea6a2a]" /> Live Loan EMI Calculator</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-[#ea6a2a]" /> Full PDF/CSV Statements</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-[#ea6a2a]" /> 2FA PIN Security Guard</li>
              </ul>
            </div>
            <Link
              href="/login"
              className="mt-8 w-full py-3 rounded-full bg-stone-950 hover:bg-[#ea6a2a] text-center text-xs font-semibold text-white transition-colors"
            >
              Launch Demo Portal
            </Link>
          </div>

          {/* Tier 3 */}
          <div className="rounded-3xl bg-[#110f0d] border border-white/[0.08] p-7 flex flex-col justify-between">
            <div>
              <span className="text-xs font-mono uppercase text-stone-400">Enterprise Business</span>
              <div className="text-4xl font-extrabold text-white mt-3 font-mono">
                $50k<span className="text-xs font-normal text-stone-500"> / limit</span>
              </div>
              <p className="text-xs text-stone-400 mt-2">High-ceiling treasury &amp; executive oversight.</p>
              <ul className="mt-6 space-y-2.5 text-xs text-stone-300">
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400" /> Higher Daily Transfer Caps</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400" /> Staff &amp; Admin Audit Logs</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400" /> Business Loan Facilities</li>
              </ul>
            </div>
            <Link
              href="/register"
              className="mt-8 w-full py-3 rounded-full border border-white/[0.15] hover:bg-white/[0.07] text-center text-xs font-semibold text-white transition-colors"
            >
              Open Business Account
            </Link>
          </div>
        </div>
      </section>

      {/* Accordion FAQ (Inspired by Image 2) */}
      <section id="faq" className="max-w-7xl mx-auto px-6 py-20 border-t border-white/[0.07]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <span className="text-[11px] font-mono uppercase tracking-widest text-[#ea6a2a]">
              ● FAQ
            </span>
            <h2 className="text-3xl font-bold text-white mt-2">Your Questions Answered</h2>
            <p className="text-xs sm:text-sm text-stone-400 mt-2">
              Everything you need to know to explore the Apex Digital Banking simulation.
            </p>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`rounded-2xl border transition-colors ${
                    isOpen
                      ? "bg-white text-stone-950 border-white"
                      : "bg-[#110f0d] text-white border-white/[0.08] hover:border-white/[0.16]"
                  }`}
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between text-left text-xs sm:text-sm font-semibold"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs text-stone-600 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer with Large Watermark (Inspired by Image 2) */}
      <footer className="border-t border-white/[0.08] pt-14 pb-6 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs text-stone-500 mb-10">
          <span>Apex Digital Banking System • Next.js App Router, Redux Toolkit, Prisma &amp; Tailwind</span>
          <div className="flex gap-5">
            <Link href="/login" className="hover:text-white transition-colors">Sign In</Link>
            <Link href="/register" className="hover:text-white transition-colors">Register</Link>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 select-none pointer-events-none">
          <div className="text-[14vw] sm:text-[110px] lg:text-[148px] font-black tracking-tighter leading-none text-white/[0.04] text-center">
            APEX BANK
          </div>
        </div>
      </footer>
    </div>
  );
}
