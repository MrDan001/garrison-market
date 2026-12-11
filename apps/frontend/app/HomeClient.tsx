// FILE: apps/frontend/app/HomeClient.tsx
//
// The actual homepage — moved out of page.tsx unchanged except for the
// registrationOpen prop and its use at each "Get started"/"Start Free
// Trial"/"Choose {plan}" CTA (Stage 4 of the 100-day waitlist gate).
// page.tsx is now a thin Server Component that fetches the gate status
// and passes it down, so this stays a client component (all the
// scroll/typewriter/menu interactivity) without needing its own fetch.

"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { Oswald, Inter, IBM_Plex_Mono } from "next/font/google";
import { PLANS, type PlanId } from "@/lib/plans";
import {
  Boxes,
  Users,
  ClipboardList,
  ArrowUpRight,
  X,
  Check,
  ShieldAlert,
  Zap,
  TrendingDown,
  ChevronDown,
  Crown,
  Menu,
  ShieldCheck,
  Handshake,
} from "lucide-react";

const display = Oswald({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-display" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono" });

const receiptLines = [
  { text: "GARRISON MARKET — SAMPLE WORKSPACE", muted: true },
  { text: "STOCK ITEMS ............ 248 EXAMPLE", muted: false },
  { text: "RESTOCK ALERT .......... 3 ITEMS", warn: true },
  { text: "SAMPLE SALE ............ ORDER #0231", muted: false },
  { text: "EXPENSE LOGGED ......... SUPPLIES", muted: false },
  { text: "TEAM REPORT ............ SUBMITTED", muted: false },
];

const tickerItems = [
  "ONE VIEW OF YOUR INVENTORY",
  "SALES YOUR TEAM CAN ACCOUNT FOR",
  "EXPENSES IN THE SAME WORKSPACE",
  "CUSTOMER RECORDS THAT STAY ORGANIZED",
  "CLEARER DAY-TO-DAY OPERATIONS",
];

const painPoints = [
  "Stock counts, sales and expenses live in different notebooks or spreadsheets",
  "Owners have to chase staff to understand what happened during a shift",
  "Customer balances and part-payments are difficult to follow",
  "You cannot get a clear picture of every location from one place",
];

const withGarrison = [
  "Keep products, quantities and restock alerts in one inventory",
  "Give each team member their own access and activity history",
  "Record expenses, customer balances and sales alongside operations",
  "Review your stores and business reports from one workspace",
];

const deepFeatures = [
  {
    icon: Boxes,
    tag: "INVENTORY",
    title: "Know what you have, where it is, and when to restock",
    desc: "Organize products, categories, quantities and pricing in one inventory. Track stock by item or supported measurement, review stock activity, and set low-stock thresholds so your team can act before products run out.",
    mock: [
      { label: "Long-grain rice", value: "248 units", tone: "ok" },
      { label: "Cooking oil", value: "RESTOCK SOON", tone: "warn" },
      { label: "Bottled water", value: "OUT OF STOCK", tone: "danger" },
    ],
  },
  {
    icon: Zap,
    tag: "SALES",
    title: "Keep every sale connected to your team",
    desc: "Record orders and sales activity in the same workspace as your inventory. Owners can review sales history while staff use their own accounts to handle the work they are assigned.",
    mock: [
      { label: "Orders today", value: "23", tone: "ok" },
      { label: "Team activity", value: "UP TO DATE", tone: "ok" },
      { label: "Stock updates", value: "LIVE LOG", tone: "warn" },
    ],
  },
  {
    icon: Users,
    tag: "TEAM MANAGEMENT",
    title: "Give people the access they need to do their work",
    desc: "Create individual staff accounts, manage access, review activity and receive staff reports. Keep day-to-day work moving without sharing the owner's account with the whole team.",
    mock: [
      { label: "Store supervisor", value: "ACTIVE", tone: "ok" },
      { label: "Sales associate", value: "ACTIVE", tone: "ok" },
      { label: "Cashier", value: "ACCESS PAUSED", tone: "danger" },
    ],
  },
  {
    icon: TrendingDown,
    tag: "EXPENSES",
    title: "Bring business expenses into the same picture",
    desc: "Record operating expenses alongside sales and inventory activity. Keep a clearer history of business spending and use reports to understand what is happening across your operation.",
    mock: [
      { label: "Supplies", value: "RECORDED", tone: "ok" },
      { label: "Transport", value: "RECORDED", tone: "ok" },
      { label: "Pending review", value: "2 ITEMS", tone: "warn" },
    ],
  },
  {
    icon: ClipboardList,
    tag: "CUSTOMERS & REPORTS",
    title: "Keep customer records and business reports together",
    desc: "Maintain customer profiles, review balances and part-payments, manage invoices and check reports without switching between disconnected tools.",
    mock: [
      { label: "Customer records", value: "ORGANIZED", tone: "ok" },
      { label: "Part-payments", value: "HISTORY SAVED", tone: "ok" },
      { label: "Daily reports", value: "READY TO REVIEW", tone: "warn" },
    ],
  },
];

const businessTypes = [
  "Retail and specialty stores",
  "Wholesale and distribution",
  "Food and beverage retailers",
  "Beauty and personal care",
  "Electronics and accessories",
  "Businesses with multiple locations",
];

const steps = [
  { n: "01", title: "Set up your inventory", desc: "Add products, categories, quantities and the details your team needs to work accurately." },
  { n: "02", title: "Bring your team in", desc: "Create staff accounts and give each person access for their responsibilities." },
  { n: "03", title: "Manage the moving parts", desc: "Review sales, stock, expenses, customers and reports from one connected workspace." },
];

const displayLimit = (n: number) => (n === Infinity ? "Unlimited" : n);

function getGoodies(planId: PlanId): { supersetOf: string | null; items: string[] } {
  const plan = PLANS[planId];
  const items: string[] = [];

  items.push(
    `${displayLimit(plan.maxStores)} location${plan.maxStores !== 1 ? "s" : ""}, ${displayLimit(plan.maxStaff)} staff logins, ${displayLimit(plan.maxProducts)} products`
  );

  if (planId === "basic") {
    items.push("Inventory, checkout, expenses and invoices");
    items.push("Daily reports, staff management and announcements");
    items.push("Push notifications, admin chat and screenshot lock");
  }
  if (plan.businessSummaryChart) items.push("Sales and business summary charts");
  if (plan.debtors) items.push("Customer balances and part-payment history");
  if (plan.customerProfiles) items.push("Customer profiles and purchase history");
  if (plan.staffConsignment) items.push("Staff consignment and stock sign-out");
  if (plan.ownerConsignment) items.push("Owner-managed stock consignment");

  return {
    supersetOf: planId === "premium" ? "Basic" : planId === "max" ? "Pro" : null,
    items,
  };
}

const faqs = [
  {
    q: "Who is Garrison Market designed for?",
    a: "Garrison Market is for business owners and teams that need to keep inventory, sales, staff activity and everyday operations organized in one place.",
  },
  {
    q: "Can my employees use the platform too?",
    a: "Yes. Owners can create individual staff accounts and manage access. Team members use their own login for the tasks and information available to their role.",
  },
  {
    q: "Can I manage more than one location?",
    a: "Yes. Multiple-location management is available, with the number of locations depending on the selected plan.",
  },
  {
    q: "What can I manage in Garrison Market?",
    a: "You can manage inventory, sales, staff, expenses, customer records, invoices, reports and supported stock hand-offs from one workspace.",
  },
  {
    q: "Do I need special equipment or technical experience?",
    a: "No special equipment is required to get started. Garrison Market is designed for everyday use on a phone, with a web-based workspace for owners and staff.",
  },
];

// --- 1. Layout-Stable Typewriter Component ---
function Typewriter({ text, speed = 15, active = false }: { text: string; speed?: number; active: boolean }) {
  const [currentText, setCurrentText] = useState("");

  useEffect(() => {
    if (!active) return;

    let i = 0;
    setCurrentText("");
    const timer = setInterval(() => {
      setCurrentText((prev) => text.substring(0, i + 1));
      i++;
      if (i >= text.length) {
        clearInterval(timer);
      }
    }, speed);
    return () => clearInterval(timer);
  }, [active, text, speed]);

  return (
    <span className="relative inline-block w-full">
      {/* Invisible text reserves exact space so layout never shifts */}
      <span className="invisible select-none pointer-events-none block">{text}</span>
      {/* Visible typing text */}
      <span className="absolute left-0 top-0 w-full block">{currentText}</span>
    </span>
  );
}

// --- 2. Scroll-driven Unfurl Wrapper (One-Shot Trigger) ---
function ScrollUnfurl({ children, className = "" }: { children: (active: boolean) => React.ReactNode; className?: string }) {
  const [hasEntered, setHasEntered] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);
  const hasFiredRef = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Trigger unroll ONCE when entering viewport and stick
        if (entry.isIntersecting && !hasFiredRef.current) {
          hasFiredRef.current = true;
          setHasEntered(true);
        }
      },
      {
        threshold: 0.1, 
        rootMargin: "0px 0px -10% 0px",
      }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={elementRef}
      className={`${className} scroll-unfurl-element ${hasEntered ? "unrolled" : "rolled"}`}
    >
      {children(hasEntered)}
    </div>
  );
}

export default function HomeClient({ registrationOpen }: { registrationOpen: boolean }) {
  const ctaHref = (plan?: string) => (registrationOpen ? `/register${plan ? `?plan=${plan}` : ""}` : "/waitlist");
  const ctaLabel = (openLabel: string) => (registrationOpen ? openLabel : "Join the waitlist");

  const [openPlan, setOpenPlan] = useState<PlanId | null>("premium");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <div
      className={`${display.variable} ${body.variable} ${mono.variable} min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)] overflow-x-hidden relative gm-home-redesign`}
      style={{ fontFamily: "var(--font-body)" }}
    >
      {/* Ambient background glows */}
      <div className="absolute inset-0 pointer-events-none z-0" aria-hidden="true">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-red-900/10 rounded-full blur-[120px] mix-blend-screen" />
        <div className="absolute top-[40%] right-10 w-[600px] h-[600px] bg-indigo-950/20 rounded-full blur-[140px] mix-blend-screen" />
        <div className="absolute bottom-[10%] left-10 w-[500px] h-[500px] bg-red-950/10 rounded-full blur-[130px] mix-blend-screen" />
        
      </div>

      {/* Ticker */}
      <div className="bg-[#E55345] text-[#0A0F1D] overflow-hidden whitespace-nowrap py-2.5 relative z-40">
        <div className="inline-flex animate-[scroll_18s_linear_infinite] hover:[animation-play-state:paused]">
          {[...tickerItems, ...tickerItems, ...tickerItems].map((item, i) => (
            <span key={i} className="mx-6 text-xs font-black tracking-widest uppercase flex items-center gap-2" style={{ fontFamily: "var(--font-mono)" }}>
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--bg-app)] inline-block" /> {item}
            </span>
          ))}
        </div>
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 w-full z-50 border-b border-white/10 bg-[#0D1527]/95 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-[76px] flex items-center justify-between">
          <div className="flex items-center gap-2 group cursor-pointer">
            <div className="h-8 w-8 rounded-sm bg-[#F1EEE3] flex items-center justify-center transition-all duration-300 group-hover:bg-[#E55345] group-hover:rotate-12 group-hover:scale-110">
              <span className="text-[#0D1527] font-extrabold text-sm group-hover:text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>G</span>
            </div>
            <span className="font-extrabold tracking-tight text-[var(--text-primary)] group-hover:text-[#E55345] transition-colors" style={{ fontFamily: "var(--font-display)" }}>
              GARRISON MARKET
            </span>
          </div>
          <div className="hidden lg:flex items-center gap-6">
            <Link href="#features" className="text-sm font-semibold text-[var(--text-primary)]/70 hover:text-[var(--text-primary)] transition-colors">
              Features
            </Link>
            <Link href="/solutions" className="text-sm font-semibold text-[var(--text-primary)]/70 hover:text-[var(--text-primary)] transition-colors">
              Solutions
            </Link>
            <Link href="#plan-basic" className="text-sm font-semibold text-[var(--text-primary)]/70 hover:text-[var(--text-primary)] transition-colors">
              Basic
            </Link>
            <Link href="#plan-premium" className="text-sm font-semibold text-[var(--text-primary)]/70 hover:text-[var(--text-primary)] transition-colors">
              Pro
            </Link>
            <Link href="/download" className="text-sm font-semibold text-[var(--text-primary)]/70 hover:text-[#E55345] transition-colors">
              Download app
            </Link>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <Link href="/login" className="hidden sm:inline text-sm font-semibold text-[var(--text-primary)]/80 hover:text-[var(--text-primary)] transition-all hover:scale-105">
              Sign in
            </Link>
            <Link
              href={ctaHref()}
              className="text-xs sm:text-sm font-black uppercase tracking-wider bg-[#F1EEE3] text-[#0D1527] px-4 py-2 rounded-none border border-transparent hover:border-[#E55345] hover:bg-transparent hover:text-[#E55345] shadow-[0_4px_12px_rgba(241,238,227,0.1)] hover:shadow-[0_4px_20px_rgba(229,83,69,0.3)] transition-all duration-300"
            >
              {ctaLabel("Get started")}
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              className="lg:hidden h-9 w-9 flex items-center justify-center border border-[var(--border-subtle)]/20 text-[var(--text-primary)] hover:border-[#E55345] hover:text-[#E55345] transition-colors"
            >
              <Menu size={18} strokeWidth={2.5} />
            </button>
          </div>
        </div>

      </nav>

      {/* Hamburger menu overlay + drawer */}
      <div
        className={`fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
          menuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setMenuOpen(false)}
        aria-hidden={!menuOpen}
      />
      <aside
        className={`fixed top-0 right-0 z-[70] h-full w-[85%] max-w-sm bg-[var(--bg-app)] border-l border-[var(--border-subtle)]/10 shadow-2xl transition-transform duration-300 ease-out overflow-y-auto ${
          menuOpen ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
      >
        <div className="flex items-center justify-between px-6 h-16 border-b border-[var(--border-subtle)]/10">
          <span className="font-extrabold tracking-tight text-sm" style={{ fontFamily: "var(--font-display)" }}>
            MENU
          </span>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
            className="h-9 w-9 flex items-center justify-center border border-[var(--border-subtle)]/20 hover:border-[#E55345] hover:text-[#E55345] transition-colors"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        <nav className="px-6 py-8 space-y-10">
          <div className="flex flex-col gap-3">
            <Link
              href={ctaHref()}
              onClick={() => setMenuOpen(false)}
              className="text-center text-sm font-black uppercase tracking-wider bg-[#F1EEE3] text-[#0D1527] px-4 py-3 hover:bg-[#E55345] hover:text-[var(--text-primary)] transition-colors"
            >
              {ctaLabel("Get started")}
            </Link>
            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="text-center text-sm font-bold uppercase tracking-wider border border-[var(--border-subtle)]/20 px-4 py-3 hover:border-[#E55345] hover:text-[#E55345] transition-colors"
            >
              Sign in
            </Link>
          </div>

          <div>
            <h4
              className="text-[11px] font-black uppercase tracking-widest text-[var(--text-primary)]/40 mb-3"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              Explore
            </h4>
            <ul className="space-y-1">
              <li>
                <Link href="#features" onClick={() => setMenuOpen(false)} className="flex items-center justify-between py-2.5 text-sm font-semibold text-[var(--text-primary)]/80 hover:text-[#E55345] transition-colors">
                  Features <ArrowUpRight size={14} />
                </Link>
              </li>
              <li>
                <Link href="/solutions" onClick={() => setMenuOpen(false)} className="flex items-center justify-between py-2.5 text-sm font-semibold text-[var(--text-primary)]/80 hover:text-[#E55345] transition-colors">
                  Business solutions <ArrowUpRight size={14} />
                </Link>
              </li>
              <li>
                <Link href="/download" onClick={() => setMenuOpen(false)} className="flex items-center justify-between py-2.5 text-sm font-semibold text-[var(--text-primary)]/80 hover:text-[#E55345] transition-colors">
                  Download mobile app <ArrowUpRight size={14} />
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4
              className="text-[11px] font-black uppercase tracking-widest text-[var(--text-primary)]/40 mb-3"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              Plans
            </h4>
            <ul className="space-y-1">
              <li>
                <Link
                  href="#plan-basic"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between py-2.5 text-sm font-semibold text-[var(--text-primary)]/80 hover:text-[#E55345] transition-colors"
                >
                  Basic plan <ArrowUpRight size={14} />
                </Link>
              </li>
              <li>
                <Link
                  href="#plan-premium"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between py-2.5 text-sm font-semibold text-[var(--text-primary)]/80 hover:text-[#E55345] transition-colors"
                >
                  Pro plan <ArrowUpRight size={14} />
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4
              className="text-[11px] font-black uppercase tracking-widest text-[var(--text-primary)]/40 mb-3"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              Partner with us
            </h4>
            <Link
              href="/affiliate/register"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 py-2.5 text-sm font-bold text-[#E55345]"
            >
              <Handshake size={16} /> Become an affiliate
            </Link>
          </div>

          <div>
            <h4
              className="text-[11px] font-black uppercase tracking-widest text-[var(--text-primary)]/40 mb-3"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              Trust &amp; legal
            </h4>
            <ul className="space-y-1">
              <li>
                <Link
                  href="/security"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 py-2.5 text-sm font-semibold text-[var(--text-primary)]/80 hover:text-[var(--text-primary)] transition-colors"
                >
                  <ShieldCheck size={14} className="text-[var(--text-primary)]/40" /> Security
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  onClick={() => setMenuOpen(false)}
                  className="block py-2.5 text-sm font-semibold text-[var(--text-primary)]/80 hover:text-[var(--text-primary)] transition-colors"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  onClick={() => setMenuOpen(false)}
                  className="block py-2.5 text-sm font-semibold text-[var(--text-primary)]/80 hover:text-[var(--text-primary)] transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/dpa"
                  onClick={() => setMenuOpen(false)}
                  className="block py-2.5 text-sm font-semibold text-[var(--text-primary)]/80 hover:text-[var(--text-primary)] transition-colors"
                >
                  Data Processing Agreement
                </Link>
              </li>
              <li>
                <Link
                  href="/refund-policy"
                  onClick={() => setMenuOpen(false)}
                  className="block py-2.5 text-sm font-semibold text-[var(--text-primary)]/80 hover:text-[var(--text-primary)] transition-colors"
                >
                  Refund Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/msa"
                  onClick={() => setMenuOpen(false)}
                  className="block py-2.5 text-sm font-semibold text-[var(--text-primary)]/80 hover:text-[var(--text-primary)] transition-colors"
                >
                  Master Service Agreement
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4
              className="text-[11px] font-black uppercase tracking-widest text-[var(--text-primary)]/40 mb-3"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              Contact
            </h4>
            <a
              href="https://wa.me/2349067859200"
              target="_blank"
              rel="noopener noreferrer"
              className="block py-2.5 text-sm font-semibold text-[var(--text-primary)]/80 hover:text-[var(--text-primary)] transition-colors"
            >
              WhatsApp: +234 906 785 9200
            </a>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="px-6 max-w-7xl mx-auto relative z-10">
        
        {/* Section 1: Redesigned hero */}
        <section className="relative grid lg:grid-cols-[1.02fr_0.98fr] gap-12 xl:gap-20 items-center py-16 sm:py-24 lg:py-28">
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E55345]/30 bg-[#E55345]/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#F17A6E] mb-7">
              <span className="h-2 w-2 rounded-full bg-[#E55345]" />
              Business operations, brought together
            </div>
            <h1 className="text-[3.15rem] sm:text-[4.5rem] lg:text-[5.15rem] leading-[0.98] font-bold text-[var(--text-primary)] mb-7 tracking-[-0.045em]" style={{ fontFamily: "var(--font-display)" }}>
              Run your business.
              <span className="block text-[#E55345]">Know your numbers.</span>
            </h1>
            <p className="text-[var(--text-primary)]/70 text-base sm:text-lg max-w-xl mb-9 leading-8">
              Keep inventory, sales, staff activity, expenses and customer records connected. Garrison Market gives owners a clearer view of the business and gives teams one place to do the work.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link href={ctaHref()} className="inline-flex items-center justify-center gap-3 bg-[#E55345] text-white hover:bg-[#cf493e] px-7 py-4 rounded-md font-bold transition-all duration-200 shadow-[0_12px_30px_rgba(229,83,69,0.22)]">
                {ctaLabel("Get started")} <ArrowUpRight size={18} />
              </Link>
              <Link href="/solutions" className="inline-flex items-center justify-center gap-2 border border-[var(--border-subtle)]/25 bg-white/[0.03] text-[var(--text-primary)] px-7 py-4 rounded-md font-semibold hover:border-[#E55345]/60 transition-colors">
                Explore business solutions
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[var(--text-primary)]/50">
              <span className="inline-flex items-center gap-2"><Check size={14} className="text-emerald-400" /> Owner and staff accounts</span>
              <span className="inline-flex items-center gap-2"><Check size={14} className="text-emerald-400" /> Multiple locations on eligible plans</span>
              <span className="inline-flex items-center gap-2"><Check size={14} className="text-emerald-400" /> Works on phone and desktop</span>
            </div>
          </div>

          <div className="relative w-full max-w-[620px] mx-auto lg:ml-auto">
            <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-[#E55345]/20 via-transparent to-indigo-500/10 blur-2xl" />
            <div className="relative rounded-2xl border border-white/10 bg-[#111a2c] shadow-[0_32px_90px_rgba(0,0,0,0.42)] overflow-hidden">
              <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-5 border-b border-white/10">
                <div>
                  <p className="text-sm font-bold text-white">Business overview</p>
                  <p className="text-[11px] text-white/45 mt-1">Illustrative workspace · Example data</p>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full bg-emerald-400/10 border border-emerald-400/20 px-3 py-1.5 text-[10px] font-semibold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Workspace preview
                </span>
              </div>
              <div className="p-5 sm:p-7 space-y-5">
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-white/[0.045] border border-white/[0.07] p-3 sm:p-4">
                    <p className="text-[10px] sm:text-xs text-white/45 mb-2">Stock items</p>
                    <p className="text-xl sm:text-2xl font-bold text-white">248</p>
                    <p className="text-[10px] text-emerald-300 mt-1">Example count</p>
                  </div>
                  <div className="rounded-xl bg-white/[0.045] border border-white/[0.07] p-3 sm:p-4">
                    <p className="text-[10px] sm:text-xs text-white/45 mb-2">Sales today</p>
                    <p className="text-xl sm:text-2xl font-bold text-white">23</p>
                    <p className="text-[10px] text-white/35 mt-1">Sample orders</p>
                  </div>
                  <div className="rounded-xl bg-white/[0.045] border border-white/[0.07] p-3 sm:p-4">
                    <p className="text-[10px] sm:text-xs text-white/45 mb-2">To restock</p>
                    <p className="text-xl sm:text-2xl font-bold text-[#F3A16F]">3</p>
                    <p className="text-[10px] text-white/35 mt-1">Needs attention</p>
                  </div>
                </div>
                <div className="rounded-xl bg-white/[0.035] border border-white/[0.07] p-4 sm:p-5">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <p className="text-sm font-semibold text-white">Inventory health</p>
                      <p className="text-[11px] text-white/40 mt-1">Sample stock status</p>
                    </div>
                    <Boxes size={18} className="text-[#E55345]" />
                  </div>
                  <div className="space-y-4">
                    {[
                      { name: "Long-grain rice", detail: "248 units", width: "82%", tone: "bg-emerald-400" },
                      { name: "Cooking oil", detail: "Restock soon", width: "38%", tone: "bg-amber-400" },
                      { name: "Bottled water", detail: "Out of stock", width: "8%", tone: "bg-[#E55345]" },
                    ].map((item) => (
                      <div key={item.name}>
                        <div className="flex justify-between gap-3 text-xs mb-2">
                          <span className="text-white/80 font-medium">{item.name}</span>
                          <span className="text-white/45">{item.detail}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div className={`h-full rounded-full ${item.tone}`} style={{ width: item.width }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/[0.07] bg-white/[0.035] p-4 flex items-center gap-3">
                    <div className="h-9 w-9 rounded-lg bg-[#E55345]/15 text-[#F17A6E] flex items-center justify-center"><Users size={17} /></div>
                    <div><p className="text-xs text-white/80 font-semibold">Team access</p><p className="text-[10px] text-white/40 mt-1">Role-based accounts</p></div>
                  </div>
                  <div className="rounded-xl border border-white/[0.07] bg-white/[0.035] p-4 flex items-center gap-3">
                    <div className="h-9 w-9 rounded-lg bg-emerald-400/10 text-emerald-300 flex items-center justify-center"><ClipboardList size={17} /></div>
                    <div><p className="text-xs text-white/80 font-semibold">Business records</p><p className="text-[10px] text-white/40 mt-1">Sales, costs and balances</p></div>
                  </div>
                </div>
              </div>
              <div className="border-t border-white/10 px-5 sm:px-7 py-3 flex items-center justify-between text-[10px] text-white/35">
                <span>Designed for day-to-day operations</span>
                <span>Garrison Market</span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Agitation */}
        <ScrollUnfurl>
          {(active) => (
            <section className="py-20 sm:py-28 border-t border-[var(--border-subtle)]/10 relative">
              <div className="text-center mb-16">
                <div
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#E55345] mb-4 bg-[#E55345]/10 px-3 py-1 border border-[#E55345]/20"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  <TrendingDown size={14} /> The real cost of guessing
                </div>
                <h2
                  className="text-4xl sm:text-5xl font-black text-[var(--text-primary)] tracking-tight uppercase"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Every disconnected tool leaves a <span className="text-[#E55345] hover-glitch">blind spot.</span>
                </h2>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-[var(--bg-surface)]/80 backdrop-blur-sm border border-[#E55345]/30 rounded-none p-8 hover:border-[#E55345]/80 hover:shadow-[0_10px_30px_rgba(229,83,69,0.05)] transition-all duration-300 transform hover:-translate-y-1">
                  <h3 className="text-xs font-black uppercase tracking-[0.25em] text-[#E55345] mb-6 flex items-center gap-2" style={{ fontFamily: "var(--font-mono)" }}>
                    <span className="h-2 w-2 rounded-full bg-[#E55345]" /> The old way
                  </h3>
                  <ul className="space-y-5">
                    {painPoints.map((p, index) => (
                      <li key={p} className="flex items-start gap-3.5 text-sm text-[var(--text-primary)]/70 group">
                        <div className="p-1 rounded-sm bg-[#E55345]/10 group-hover:bg-[#E55345]/20 transition-colors">
                          <X size={14} className="text-[#E55345] shrink-0" />
                        </div>
                        <span className="group-hover:text-[var(--text-primary)] transition-colors">
                          <Typewriter text={p} active={active} speed={10 + index * 2} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-[var(--bg-surface)]/80 backdrop-blur-sm border border-emerald-500/30 rounded-none p-8 hover:border-emerald-500/80 hover:shadow-[0_10px_30px_rgba(16,185,129,0.05)] transition-all duration-300 transform hover:-translate-y-1">
                  <h3 className="text-xs font-black uppercase tracking-[0.25em] text-emerald-400 mb-6 flex items-center gap-2" style={{ fontFamily: "var(--font-mono)" }}>
                    <span className="h-2 w-2 rounded-full bg-emerald-400" /> With Garrison Market
                  </h3>
                  <ul className="space-y-5">
                    {withGarrison.map((p, index) => (
                      <li key={p} className="flex items-start gap-3.5 text-sm text-[var(--text-primary)]/70 group">
                        <div className="p-1 rounded-sm bg-emerald-500/10 group-hover:bg-emerald-500/20 transition-colors">
                          <Check size={14} className="text-emerald-400 shrink-0" />
                        </div>
                        <span className="group-hover:text-[var(--text-primary)] transition-colors">
                          <Typewriter text={p} active={active} speed={10 + index * 2} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}
        </ScrollUnfurl>

        {/* Section 3: Deep Features */}
        <section className="py-16 sm:py-24 border-t border-[var(--border-subtle)]/10 space-y-24">
          {deepFeatures.map((f, i) => (
            <ScrollUnfurl key={f.title}>
              {(active) => (
                <div className={`grid md:grid-cols-2 gap-12 items-center ${i % 2 === 1 ? "md:[&>*:first-child]:order-2" : ""}`}>
                  <div className="space-y-5">
                    <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-[#E55345] bg-[#E55345]/10 px-3 py-1.5"
                         style={{ fontFamily: "var(--font-mono)" }}>
                      <f.icon size={14} /> {f.tag}
                    </div>
                    <h3 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
                      {f.title}
                    </h3>
                    <p className="text-[var(--text-primary)]/70 leading-relaxed text-base">
                      <Typewriter text={f.desc} active={active} speed={12} />
                    </p>
                  </div>
                  
                  <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)]/10 rounded-none p-6 shadow-2xl relative overflow-hidden group hover:border-[#E55345]/30 transition-all duration-300">
                    <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#E55345]/40 to-transparent animate-[scroll_4s_linear_infinite]" />
                    <div className="mb-4 flex items-center justify-between gap-3 border-b border-[var(--border-subtle)]/10 pb-3">
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-primary)]/45" style={{ fontFamily: "var(--font-mono)" }}>
                        Illustrative workspace preview
                      </span>
                      <span className="text-[9px] font-bold uppercase tracking-wider text-[#E55345]">
                        Example data
                      </span>
                    </div>
                    <div className="space-y-3.5">
                      {f.mock.map((row) => (
                        <div
                          key={row.label}
                          className="flex justify-between items-center px-4 py-3.5 rounded-none bg-[var(--bg-app)]/80 border border-[var(--border-subtle)]/5 hover:border-[var(--border-subtle)]/15 transition-all duration-200"
                        >
                          <span className="text-xs font-bold text-[var(--text-primary)]/70">{row.label}</span>
                          <span
                            className={`text-xs font-black uppercase tracking-wider ${
                              row.tone === "danger" 
                              ? "text-[#E55345] animate-pulse" 
                              : row.tone === "warn" 
                              ? "text-amber-400 font-bold" 
                              : "text-emerald-400"
                            }`}
                            style={{ fontFamily: "var(--font-mono)" }}
                          >
                            {row.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </ScrollUnfurl>
          ))}
        </section>

        {/* Section 4: Businesses we support */}
        <ScrollUnfurl>
          {() => (
            <section className="py-16 sm:py-20 border-t border-[var(--border-subtle)]/10">
              <div className="max-w-3xl mx-auto text-center mb-10">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#E55345] mb-4 bg-[#E55345]/10 px-3 py-1 border border-[#E55345]/20" style={{ fontFamily: "var(--font-mono)" }}>
                  <Boxes size={14} /> One platform, many business types
                </div>
                <h2 className="text-3xl sm:text-4xl font-black text-[var(--text-primary)] tracking-tight uppercase" style={{ fontFamily: "var(--font-display)" }}>
                  Built for businesses that manage products and people.
                </h2>
                <p className="mt-4 text-sm sm:text-base text-[var(--text-primary)]/65 leading-relaxed">
                  From a single location to a growing operation, bring the everyday work of your business into one place.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {businessTypes.map((type) => (
                  <div key={type} className="border border-[var(--border-subtle)]/15 bg-[var(--bg-surface)]/70 px-5 py-4 text-sm font-semibold text-[var(--text-primary)]/75 flex items-center gap-3">
                    <Check size={15} className="text-emerald-400 shrink-0" />
                    {type}
                  </div>
                ))}
              </div>
            </section>
          )}
        </ScrollUnfurl>

        {/* Section 5: Process Steps */}
        <ScrollUnfurl>
          {(active) => (
            <section className="py-20 sm:py-28 border-t border-[var(--border-subtle)]/10 relative">
              <h2
                className="text-4xl sm:text-5xl font-black text-[var(--text-primary)] mb-16 text-center tracking-tight uppercase"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Three steps. That's it.
              </h2>
              <div className="grid md:grid-cols-3 gap-10">
                {steps.map((s, idx) => (
                  <div key={s.n} className="relative group p-6 border border-transparent hover:border-[var(--border-subtle)]/5 transition-all duration-300 hover:bg-[var(--bg-surface)]/30">
                    <div
                      className="text-7xl font-black text-[var(--text-primary)]/5 group-hover:text-[#E55345]/15 mb-4 transition-colors select-none"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {s.n}
                    </div>
                    <h3 className="text-xl font-bold text-[var(--text-primary)] mb-3 group-hover:text-[var(--text-primary)] transition-colors">{s.title}</h3>
                    <p className="text-sm text-[var(--text-primary)]/60 leading-relaxed min-h-[50px]">
                      <Typewriter text={s.desc} active={active} speed={15 + idx * 3} />
                    </p>
                    <div className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#E55345] group-hover:w-full transition-all duration-500" />
                  </div>
                ))}
              </div>
            </section>
          )}
        </ScrollUnfurl>

        {/* Section 6: Pricing */}
        <ScrollUnfurl>
          {() => (
            <section className="py-20 sm:py-28 border-t border-[var(--border-subtle)]/10">
              <div className="border border-[var(--border-subtle)]/15 rounded-none p-8 md:p-16 bg-[var(--bg-surface)] shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#E55345]/5 via-transparent to-transparent pointer-events-none" />
                <h2
                  className="text-4xl sm:text-5xl font-black text-[var(--text-primary)] mb-4 text-center tracking-tight uppercase"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Stop losing money guessing.
                </h2>
                <p className="text-center text-[var(--text-primary)]/50 mb-14 text-sm font-semibold uppercase tracking-wider">
                  Start with a trial. Subscription rates are tailored and agreed individually before activation.
                </p>

                <div className="max-w-2xl mx-auto space-y-6">
                  {(["basic", "premium", "max"] as PlanId[]).map((planId) => {
                    const plan = PLANS[planId];
                    const goodies = getGoodies(planId);
                    const isMax = planId === "max";
                    const isPopular = planId === "premium";
                    const accentBorder = isPopular
                      ? "border-[#E55345]"
                      : isMax
                      ? "border-amber-500/40"
                      : "border-[var(--border-subtle)]/15";
                    const accentText = isPopular
                      ? "text-[#E55345]"
                      : isMax
                      ? "text-amber-400"
                      : "text-[var(--text-primary)]/70";

                    return (
                      <div
                        key={planId}
                        id={`plan-${planId}`} className={`bg-[var(--bg-app)] border ${accentBorder} rounded-none relative p-6 sm:p-8 transition-colors duration-300`}
                      >
                        {isPopular && (
                          <span className="absolute -top-3 left-6 bg-[#E55345] text-[#F1EEE3] text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-sm shadow-md">
                            Popular Choice
                          </span>
                        )}
                        {isMax && (
                          <span className="absolute -top-3 left-6 bg-amber-500 text-[#0D1527] text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-sm shadow-md flex items-center gap-1">
                            <Crown size={11} /> Unlimited
                          </span>
                        )}

                        <div className="mb-6">
                          <div className="text-xl font-black uppercase tracking-widest text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>
                            {plan.name}
                          </div>
                        </div>

                        {goodies.supersetOf && (
                          <p
                            className={`text-[11px] font-black uppercase tracking-widest mb-3 ${accentText}`}
                            style={{ fontFamily: "var(--font-mono)" }}
                          >
                            Everything in {goodies.supersetOf}, plus:
                          </p>
                        )}

                        <ul className="space-y-3 mb-6">
                          {goodies.items.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-3 text-sm text-[var(--text-primary)]/75">
                              <Check size={15} className={`mt-0.5 shrink-0 ${accentText}`} />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>

                        {isMax ? (
                          <a
                            href="https://wa.me/2349067859200"
                            className="w-full flex items-center justify-center gap-2 py-4 rounded-none font-bold uppercase tracking-wider text-xs transition-all duration-300 bg-amber-500 text-[#0D1527] hover:bg-amber-400"
                          >
                            <Handshake size={14} /> Discuss Your Plan
                          </a>
                        ) : (
                          <Link
                            href={ctaHref(planId)}
                            className={`w-full flex items-center justify-center py-4 rounded-none font-bold uppercase tracking-wider text-xs transition-all duration-300 ${
                              isPopular
                                ? "bg-[#E55345] text-[#F1EEE3] hover:bg-[#c94337] shadow-[0_4px_15px_rgba(229,83,69,0.3)]"
                                : "bg-[#F1EEE3] text-[#0D1527] hover:bg-[#E2DDD0]"
                            }`}
                          >
                            {ctaLabel(`Choose ${plan.name}`)}
                          </Link>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}
        </ScrollUnfurl>

        {/* Section 7: FAQ */}
        <ScrollUnfurl>
          {() => (
            <section className="py-16 sm:py-24 border-t border-[var(--border-subtle)]/10">
              <h2
                className="text-4xl sm:text-5xl font-black text-[var(--text-primary)] mb-12 text-center tracking-tight uppercase"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Questions, answered.
              </h2>
              <div className="max-w-2xl mx-auto space-y-4">
                {faqs.map((f) => (
                  <details key={f.q} className="group bg-[var(--bg-surface)] border border-[var(--border-subtle)]/10 hover:border-[var(--border-subtle)]/25 rounded-none px-6 py-5 transition-all duration-300">
                    <summary className="flex items-center justify-between cursor-pointer list-none text-sm font-bold text-[var(--text-primary)] select-none uppercase tracking-wide">
                      {f.q}
                      <ChevronDown size={16} className="text-[var(--text-primary)]/50 group-open:rotate-180 transition-transform shrink-0 ml-4" />
                    </summary>
                    <p className="text-sm text-[var(--text-primary)]/60 mt-4 leading-relaxed pl-1 border-l-2 border-[#E55345]">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )}
        </ScrollUnfurl>

        {/* Section 8: Final Call to Action */}
        <ScrollUnfurl>
          {(active) => (
            <section className="py-20 sm:py-28 border-t border-[var(--border-subtle)]/10">
              <div className="bg-[#E55345] rounded-none p-10 sm:p-20 text-center relative overflow-hidden shadow-2xl border border-red-500/20">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent opacity-60 pointer-events-none" />
                <ShieldAlert size={48} className="mx-auto mb-6 text-[#0A0F1D]" />
                <h2
                  className="text-4xl sm:text-6xl font-black text-[#0A0F1D] mb-6 tracking-tight uppercase leading-[0.95]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Every day on paper<br />is a day you're guessing.
                </h2>
                <p className="text-[#0A0F1D]/85 mb-10 max-w-lg mx-auto font-bold text-base sm:text-lg">
                  <Typewriter text="Bring your inventory and team into one workspace. No card required to start." active={active} speed={15} />
                </p>
                <Link
                  href={ctaHref()}
                  className="inline-flex items-center gap-3 bg-[var(--bg-app)] text-[var(--text-primary)] px-10 py-5 rounded-none font-black uppercase tracking-wider text-sm hover:bg-[var(--bg-surface)] hover:shadow-[0_10px_30px_rgba(10,15,29,0.4)] transition-all duration-300"
                >
                  {ctaLabel("Start Free Trial")} <ArrowUpRight size={18} />
                </Link>
              </div>
            </section>
          )}
        </ScrollUnfurl>
      </main>

      <footer className="border-t border-[var(--border-subtle)]/10 py-16 px-6 bg-[var(--bg-app)] relative z-20">
        <div className="max-w-6xl mx-auto grid sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12 text-sm">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="h-6 w-6 rounded-sm bg-[#F1EEE3] flex items-center justify-center">
                <span className="text-[#0D1527] font-extrabold text-xs" style={{ fontFamily: "var(--font-display)" }}>G</span>
              </div>
              <span className="font-extrabold tracking-tight text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>GARRISON MARKET</span>
            </div>
            <p className="text-[var(--text-primary)]/40 text-xs leading-relaxed max-w-xs">
              One connected workspace for inventory, sales, staff, expenses and customers.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-[var(--text-primary)]/40 mb-4" style={{ fontFamily: "var(--font-mono)" }}>
              Product
            </h4>
            <ul className="space-y-3 text-[var(--text-primary)]/60 font-semibold text-xs">
              <li><Link href="/login" className="hover:text-[var(--text-primary)] transition">Sign in</Link></li>
              <li><Link href="/download" className="hover:text-[var(--text-primary)] transition">Download mobile app</Link></li>
              <li><Link href="#plan-basic" className="hover:text-[var(--text-primary)] transition">Basic plan</Link></li>
              <li><Link href="#plan-premium" className="hover:text-[var(--text-primary)] transition">Pro plan</Link></li>
              <li><Link href="#plan-max" className="hover:text-[var(--text-primary)] transition">Max Package</Link></li>
              <li><Link href="/affiliate/register" className="hover:text-[var(--text-primary)] transition">Become an affiliate</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-[var(--text-primary)]/40 mb-4" style={{ fontFamily: "var(--font-mono)" }}>
              Contact
            </h4>
            <ul className="space-y-3 text-[var(--text-primary)]/60 font-semibold text-xs">
              <li>
                <a
                  href="https://wa.me/2349067859200"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--text-primary)] transition"
                >
                  WhatsApp: +234 906 785 9200
                </a>
              </li>
              <li>
                <a href="tel:+2349067859200" className="hover:text-[var(--text-primary)] transition">
                  Call: +234 906 785 9200
                </a>
              </li>
              <li className="text-[var(--text-primary)]/40 not-italic leading-relaxed">
                No. 24 School Road, Igwuruta-Ali,<br />
                Igwuruta, Port Harcourt,<br />
                Rivers State, Nigeria
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-[var(--text-primary)]/40 mb-4" style={{ fontFamily: "var(--font-mono)" }}>
              Legal
            </h4>
            <ul className="space-y-3 text-[var(--text-primary)]/60 font-semibold text-xs">
              <li><Link href="/terms" className="hover:text-[var(--text-primary)] transition">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-[var(--text-primary)] transition">Privacy Policy</Link></li>
              <li><Link href="/dpa" className="hover:text-[var(--text-primary)] transition">Data Processing Agreement</Link></li>
              <li><Link href="/refund-policy" className="hover:text-[var(--text-primary)] transition">Refund Policy</Link></li>
              <li><Link href="/msa" className="hover:text-[var(--text-primary)] transition">Master Service Agreement</Link></li>
              <li><Link href="/security" className="hover:text-[var(--text-primary)] transition">Security</Link></li>
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto pt-8 border-t border-[var(--border-subtle)]/5 text-center text-[var(--text-primary)]/30 text-xs font-semibold uppercase tracking-wider">
          &copy; {new Date().getFullYear()} Garrison Market. Built for the way your business works.
        </div>
      </footer>

      {/* JSON-LD structured data for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "Garrison Market",
            applicationCategory: "BusinessApplication",
            operatingSystem: "Any modern web browser; installable progressive web app",
            url: "https://gmstock.co",
            description:
              "Garrison Market is an inventory and business management platform for owners and teams. Manage products, stock levels, sales, staff access, expenses, customer records, invoices, reports and multiple business locations from one connected workspace.",
            featureList: [
              "Inventory and stock management",
              "Sales and order tracking",
              "Staff accounts and access management",
              "Business expense tracking",
              "Customer records and part-payments",
              "Invoices and business reports",
              "Multiple business locations, depending on plan",
            ],
            provider: {
              "@type": "Organization",
              name: "Garrison Market",
              url: "https://gmstock.co",
              address: {
                "@type": "PostalAddress",
                streetAddress: "No. 24 School Road, Igwuruta-Ali, Igwuruta",
                addressLocality: "Port Harcourt",
                addressRegion: "Rivers State",
                addressCountry: "NG",
              },
              contactPoint: {
                "@type": "ContactPoint",
                telephone: "+234-906-785-9200",
                contactType: "customer support",
                areaServed: "NG",
                availableLanguage: ["en"],
              },
              sameAs: ["https://wa.me/2349067859200"],
            },
          }),
        }}
      />

      {/* Dynamic Scroll-driven physics style adjustments */}
      <style>{`
        .perspective-container {
          perspective: 1600px;
          perspective-origin: 50% 10%;
        }

        .scroll-unfurl-element {
          transform-origin: top center;
          transition: transform 1.6s cubic-bezier(0.12, 0.9, 0.28, 1.01), 
                      opacity 1.4s ease-out, 
                      filter 1.2s ease-out;
          will-change: transform, opacity, filter;
        }

        .scroll-unfurl-element.rolled {
          opacity: 0;
          transform: rotateX(-85deg) translateY(-60px) scaleY(0.4);
          filter: blur(6px) brightness(0.4);
        }

        .scroll-unfurl-element.unrolled {
          opacity: 1;
          transform: rotateX(0deg) translateY(0px) scaleY(1);
          filter: blur(0px) brightness(1);
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-33.333%); }
        }

        .hover-glitch:hover {
          text-shadow: 
            0.05em 0 0 rgba(229, 83, 69, 0.75),
            -0.025em -0.05em 0 rgba(0, 255, 200, 0.75),
            0.025em 0.05em 0 rgba(110, 0, 255, 0.75);
          animation: glitch 500ms infinite;
        }

        @keyframes glitch {
          0% { text-shadow: 0.05em 0 0 rgba(229, 83, 69, 0.75), -0.025em -0.05em 0 rgba(0, 255, 200, 0.75); }
          50% { text-shadow: -0.05em -0.025em 0 rgba(229, 83, 69, 0.75), 0.025em 0.025em 0 rgba(110, 0, 255, 0.75); }
          100% { text-shadow: -0.025em 0 0 rgba(229, 83, 69, 0.75), -0.025em -0.05em 0 rgba(0, 255, 200, 0.75); }
        }

        @media (prefers-reduced-motion: reduce) {
          .scroll-unfurl-element { 
            transition: none !important;
            transform: none !important;
            opacity: 1 !important;
            filter: none !important;
          }
        }
      `}</style>
    </div>
  );
}