// MarketingSite.jsx
import React, { useState, useEffect, useRef } from "react";
import {
  ArrowRight, Menu, X, Mail, CheckCircle, Container, Calendar,
  FileText, Users, Wrench, BarChart3, Shield, Zap, Clock, Truck,
  MapPin, ChevronRight, Star, Building, Package, DollarSign,
  Receipt, Wallet, Activity, TrendingUp, Settings, Lock, Search,
  Download, Eye, ArrowUpRight, Check, Plus, Bell, Gauge, Timer,
  Send, Play, Navigation, Box, Layers, Database, Globe, Ship,
  Anchor, Smartphone, RefreshCw, Key, ShieldCheck, UserCheck,
  Briefcase, Phone, MoreHorizontal, Cloud, Fingerprint, XCircle,
  AlertTriangle, Route, CalendarDays, FileCheck, Sliders,
  ArrowRightLeft, CircleCheck, Banknote, Percent, ShieldAlert,
  LineChart, MousePointer2, BarChart2, ListChecks, Copy, Edit3,
  Printer, Upload, FileSpreadsheet, AlertCircle, Trash2
} from "lucide-react";

/* ============================================================
   DESIGN TOKENS (Updated for Neon/Cyberpunk look)
   ============================================================ */
const T = {
  ink: "#020617",        // Very dark blue/black background
  ink2: "#0A1120",
  teal: "#00F0FF",       // Neon Cyan
  tealDark: "#00B8C4",
  tealSoft: "rgba(0,240,255,0.1)",
  white: "#FFFFFF",
  muted: "#F8FAFC",
  border: "#E2E8F0",
  text: "#0F172A",
  textMuted: "#64748B",
  textLight: "#94A3B8",
};

/* ============================================================
   SCROLL REVEAL
   ============================================================ */
const Reveal = ({ children, delay = 0, className = "" }) => {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={className} style={{
      opacity: shown ? 1 : 0,
      transform: shown ? "translateY(0)" : "translateY(16px)",
      transition: `opacity 800ms cubic-bezier(0.16,1,0.3,1) ${delay}ms, transform 800ms cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
    }}>
      {children}
    </div>
  );
};

/* ============================================================
   LOGO & BUTTONS
   ============================================================ */
const Logo = ({ dark = false }) => (
  <a href="/" className="flex items-center gap-2.5 group">
    <div className="w-8 h-8 rounded-lg grid place-items-center relative overflow-hidden" style={{ background: T.ink }}>
      <div className="absolute inset-0 opacity-50" style={{ background: `linear-gradient(135deg, ${T.teal}, transparent)` }} />
      <Container className="w-4 h-4 text-white relative z-10" strokeWidth={2.5} />
    </div>
    <span className="text-[20px] font-bold tracking-[-0.02em]" style={{ color: dark ? T.text : "#fff" }}>
      NexDray
    </span>
  </a>
);

const Btn = ({ children, variant = "primary", onClick, href, icon: Icon, className = "", type = "button", size = "md" }) => {
  const sizes = { sm: "px-4 py-2 text-[13px]", md: "px-5 py-2.5 text-sm", lg: "px-6 py-3 text-[15px]" };
  
  const variants = {
    primary: { 
      background: T.teal, 
      color: T.ink, 
      border: "1px solid transparent",
      boxShadow: "0 0 15px rgba(0, 240, 255, 0.4)" 
    },
    dark: { background: T.ink, color: "#fff", border: "1px solid transparent" },
    ghost: { background: "transparent", color: T.text, border: `1px solid ${T.border}` },
    outlineLight: { 
      background: "rgba(255,255,255,0.03)", 
      color: "#fff", 
      border: "1px solid rgba(255,255,255,0.15)" 
    },
  };
  
  const Comp = href ? "a" : "button";
  return (
    <Comp href={href} type={type} onClick={onClick} className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] ${sizes[size]} ${className}`} style={variants[variant]}>
      {children}
      {Icon && <Icon className="w-4 h-4" />}
    </Comp>
  );
};

const SectionHead = ({ eyebrow, title, desc, light = false, center = true, className = "" }) => (
  <div className={`${center ? "text-center mx-auto" : ""} max-w-2xl ${className}`}>
    {eyebrow && (
      <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] mb-4" style={{ color: T.tealDark }}>
        <span className="w-1.5 h-1.5 rounded-full" style={{ background: T.tealDark }} />
        {eyebrow}
      </div>
    )}
    <h2 className="text-[28px] sm:text-[36px] lg:text-[44px] font-bold tracking-[-0.03em] leading-[1.12]" style={{ color: light ? "#fff" : T.text }}>
      {title}
    </h2>
    {desc && <p className="mt-4 text-[15px] sm:text-[17px] leading-relaxed" style={{ color: light ? "rgba(255,255,255,0.6)" : T.textMuted }}>{desc}</p>}
  </div>
);

/* ============================================================
   GLASSMORPHISM FRAME (For Mockups)
   ============================================================ */
const BrowserFrame = ({ children, title }) => (
  <div className="rounded-xl overflow-hidden border shadow-[0_30px_80px_-20px_rgba(0,240,255,0.15)] bg-[#0A1120]/90 backdrop-blur-xl" style={{ borderColor: "rgba(0,240,255,0.2)" }}>
    <div className="h-10 px-4 flex items-center justify-between border-b bg-white/5" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
      <div className="flex gap-1.5">
        <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]/80" />
        <div className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]/80" />
        <div className="w-2.5 h-2.5 rounded-full bg-[#28C840]/80" />
      </div>
      <div className="text-[10px] font-semibold tracking-[0.08em] uppercase text-white/50">{title}</div>
      <div className="w-12 flex justify-end">
        <div className="flex items-center gap-1.5 text-[9px] font-medium text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full">
          <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" /> Active Users
        </div>
      </div>
    </div>
    <div className="relative overflow-hidden flex flex-col pointer-events-none" style={{ height: '440px' }}>
      {children}
    </div>
  </div>
);

/* ============================================================
   MOCKUP 1: CONTAINER BOARD (Dark Mode Edition)
   ============================================================ */
const MockContainerBoard = () => (
  <div className="w-full bg-[#0A1120] text-[10px] font-sans flex flex-col h-full text-white/90">
    <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded bg-[#00F0FF]/20 flex items-center justify-center text-[#00F0FF]"><Anchor className="w-4 h-4"/></div>
        <div>
          <div className="font-bold text-white text-[11px]">Live Tracking Board</div>
          <div className="text-[8px] text-white/40 uppercase tracking-widest">Auto-synced with load form</div>
        </div>
      </div>
      <div className="flex gap-1">
        <div className="px-3 py-1 bg-[#00F0FF] text-[#020617] rounded font-bold shadow-[0_0_10px_rgba(0,240,255,0.3)]">IMPORTS</div>
        <div className="px-3 py-1 border border-white/10 rounded font-semibold text-white/60">EXPORTS</div>
        <div className="px-3 py-1 border border-white/10 rounded font-semibold text-white/60">BILLING</div>
      </div>
    </div>
    <div className="flex items-center justify-between px-4 py-2 border-b border-white/5 bg-white/[0.02]">
      <div className="flex items-center gap-2">
        <div className="w-48 h-6 border border-white/10 rounded flex items-center px-2 text-white/40 bg-black/20">
          <Search className="w-3 h-3 mr-1"/> Search import...
        </div>
        <div className="px-2 py-0.5 bg-white/10 text-white/70 rounded font-bold text-[9px]">Found: 37</div>
      </div>
      <div className="flex gap-3 text-[8px] font-bold text-white/50">
        <div className="flex items-center gap-1"><div className="w-2 h-2 bg-white rounded-sm"/>BILLING</div>
        <div className="flex items-center gap-1"><div className="w-2 h-2 bg-yellow-400 rounded-sm"/>READY</div>
        <div className="flex items-center gap-1"><div className="w-2 h-2 bg-green-400 rounded-sm"/>GROUNDED</div>
      </div>
    </div>
    <div className="flex-1 overflow-hidden">
      <div className="grid grid-cols-12 gap-1 px-3 py-2 bg-white/5 border-b border-white/10 font-bold text-white/50 text-[8px] uppercase">
        <div className="col-span-2">Customer</div>
        <div className="col-span-1">Rail</div>
        <div className="col-span-2">Container #</div>
        <div className="col-span-1">Pick Up</div>
        <div className="col-span-1">Size</div>
        <div className="col-span-1">SSL</div>
        <div className="col-span-1">ETA</div>
        <div className="col-span-1">LFD</div>
        <div className="col-span-2 text-right pr-2">Edit</div>
      </div>
      {[
        { cust: "APEX FREIGHT", c: "TRHU8441980", ssl: "OOCL", bg: "bg-yellow-500/10 border-yellow-500/20" }, 
        { cust: "GLOBAL RETAIL", c: "SMCU1003725", ssl: "SM LINE", bg: "bg-yellow-500/10 border-yellow-500/20" },
        { cust: "APEX FREIGHT", c: "CSNU5645358", ssl: "COSCO", bg: "bg-blue-500/10 border-blue-500/20" },
        { cust: "TECH SOLUTIONS", c: "CAIU7885370", ssl: "none", bg: "bg-blue-500/10 border-blue-500/20" },
        { cust: "APEX FREIGHT", c: "EMCU8592325", ssl: "Evergreen", bg: "bg-blue-500/10 border-blue-500/20" },
      ].map((r, i) => (
        <div key={i} className={`grid grid-cols-12 gap-1 px-3 py-2.5 border-b border-white/5 text-[9px] font-medium text-white/80 ${r.bg}`}>
          <div className="col-span-2 truncate font-semibold text-white">{r.cust}</div>
          <div className="col-span-1 text-white/50 text-[8px] leading-tight">CPKC<br/>CALGARY</div>
          <div className="col-span-2 font-mono font-bold text-[#00F0FF]">{r.c}</div>
          <div className="col-span-1 text-white/60">931038</div>
          <div className="col-span-1 text-white/60">40GE</div>
          <div className="col-span-1 truncate text-white/60">{r.ssl}</div>
          <div className="col-span-1 text-white/60">11/17</div>
          <div className="col-span-1 font-semibold text-orange-300">11/19</div>
          <div className="col-span-2 flex justify-end"><div className="bg-white/10 p-1 rounded hover:bg-white/20"><Edit3 className="w-3 h-3 text-white/70"/></div></div>
        </div>
      ))}
    </div>
  </div>
);

/* ============================================================
   MOCKUP 2: DISPATCH BOARD
   ============================================================ */
const MockDispatchBoard = () => (
  <div className="w-full bg-[#0A1120] text-[10px] font-sans flex flex-col h-full text-white">
    <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded bg-blue-500/20 flex items-center justify-center text-blue-400"><Activity className="w-4 h-4"/></div>
        <div>
          <div className="font-bold text-white text-[12px] flex items-center gap-2">Today's Board <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]"/></div>
          <div className="text-[9px] text-white/50 font-medium">Nov 23 • 11 containers • <span className="text-orange-400 font-bold">6 backdated</span></div>
        </div>
      </div>
      <div className="flex gap-2">
        <div className="px-3 py-1.5 border border-white/10 rounded bg-white/5 font-semibold text-white/70 flex items-center gap-2"><Calendar className="w-3 h-3"/> 11/23/2026</div>
        <div className="px-3 py-1.5 bg-blue-600 text-white rounded font-bold">Cards</div>
      </div>
    </div>
    <div className="grid grid-cols-4 gap-2 px-4 py-3 border-b border-white/5">
      {[
        { l: "TOTAL", v: "11", c: "text-white border-white/10" },
        { l: "PREPULL", v: "0", c: "text-blue-400 border-blue-500/30 bg-blue-500/10" },
        { l: "DELIVERY", v: "8", c: "text-yellow-400 border-yellow-500/30 bg-yellow-500/10" },
        { l: "TERMINATION", v: "3", c: "text-red-400 border-red-500/30 bg-red-500/10" },
      ].map((kpi, i) => (
        <div key={i} className={`border rounded-lg p-2 flex items-center justify-between ${kpi.c}`}>
          <div className="font-bold text-[8px] uppercase tracking-wider">{kpi.l}</div>
          <div className="font-black text-sm">{kpi.v}</div>
        </div>
      ))}
    </div>
    <div className="px-4 py-2">
      <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
        <div className="flex items-center gap-1.5 text-red-400 font-bold text-[11px] mb-2"><AlertTriangle className="w-4 h-4"/> RV Action Required (2)</div>
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-[#0A1120] border border-red-500/30 p-2 rounded shadow-sm flex flex-col">
            <div className="flex justify-between font-bold text-white text-[10px] mb-0.5">SMCU1057608</div>
            <div className="text-red-400 font-semibold text-[9px]">Terminate container! Cut-off is TODAY.</div>
          </div>
          <div className="bg-[#0A1120] border border-red-500/30 p-2 rounded shadow-sm flex flex-col">
            <div className="flex justify-between font-bold text-white text-[10px] mb-0.5">GXYU5093302</div>
            <div className="text-red-400 font-semibold text-[9px]">Terminate container! Cut-off is TODAY.</div>
          </div>
        </div>
      </div>
    </div>
    <div className="px-4 flex gap-2 overflow-hidden">
      {[
        { c: "TRHU8441980", cust: "APEX FREIGHT", type: "IMP DROP", tag: "Ready for Pickup", tagCol: "bg-red-500/20 text-red-400 border-red-500/30", driver: "Michael T." },
        { c: "SMCU1057608", cust: "PREMIER BUILDERS", type: "EXP LIVE", tag: "Ready for Pickup", tagCol: "bg-red-500/20 text-red-400 border-red-500/30", driver: "David R." },
      ].map((card, i) => (
        <div key={i} className="w-[150px] flex-shrink-0 bg-white/5 border border-white/10 rounded-lg p-2 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-[8px] font-bold text-white/50 bg-white/10 px-1 py-0.5 rounded">{card.type}</span>
              <span className={`text-[8px] font-bold px-1 py-0.5 rounded border ${card.tagCol}`}>{card.tag}</span>
            </div>
            <div className="font-bold text-[10px] text-white font-mono mt-1">{card.c}</div>
            <div className="text-[8px] text-white/60 truncate">{card.cust}</div>
          </div>
          <div className="mt-3 pt-2 border-t border-white/10 flex justify-between items-center text-[8px] text-white/50 font-semibold">
            <span className="flex items-center gap-1"><UserCheck className="w-2.5 h-2.5 text-blue-400"/> {card.driver}</span>
          </div>
        </div>
      ))}
    </div>
  </div>
);

/* ============================================================
   MOCKUP 3: INVOICES
   ============================================================ */
const MockInvoices = () => (
  <div className="w-full bg-[#0A1120] text-[10px] font-sans flex flex-col h-full text-white">
    <div className="m-3 rounded-xl border border-purple-500/30 bg-purple-500/10 p-3 shadow-sm relative overflow-hidden">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-7 h-7 rounded bg-purple-500 flex items-center justify-center text-white shadow-[0_0_10px_rgba(168,85,247,0.5)]"><Receipt className="w-4 h-4"/></div>
        <div>
          <div className="font-bold text-[11px] text-white">QUICK SEND BY CUSTOMER</div>
          <div className="text-[8px] text-white/50">Send every pending invoice in one click.</div>
        </div>
      </div>
      <div className="bg-[#0A1120] border border-white/10 rounded-lg p-2 w-64">
        <div className="flex justify-between items-start mb-1">
          <div>
            <div className="font-bold text-[10px] text-white">PEAK LOGISTICS</div>
            <div className="text-[8px] text-white/40">billing@peaklogistics.com</div>
          </div>
          <div className="bg-purple-500/20 text-purple-300 border border-purple-500/30 font-bold text-[8px] px-1.5 py-0.5 rounded">9 inv</div>
        </div>
        <div className="flex justify-between items-center text-[8px] mb-2 mt-1">
          <span className="text-white/50">#8098, #8091, #8085...</span>
          <span className="font-bold text-green-400">C$2500.00</span>
        </div>
        <div className="w-full bg-purple-600 text-white rounded text-center py-1 font-bold text-[9px] flex items-center justify-center gap-1">
          <Send className="w-2.5 h-2.5"/> Send All (9)
        </div>
      </div>
    </div>
    <div className="grid grid-cols-12 gap-2 px-4 py-2 border-y border-white/5 bg-white/5 font-bold text-white/50 text-[8px] uppercase tracking-wider">
      <div className="col-span-2">Number</div>
      <div className="col-span-4">Customer</div>
      <div className="col-span-2">Status</div>
      <div className="col-span-2 text-right">Total</div>
      <div className="col-span-2 text-right pr-2">Actions</div>
    </div>
    <div className="flex-1 bg-[#0A1120]">
      {[
        { n: "#8098", cust: "PEAK LOGISTICS", t: "US$325.00" },
        { n: "#8091", cust: "PEAK LOGISTICS", t: "US$230.00" },
        { n: "#8085", cust: "PEAK LOGISTICS", t: "US$375.00" },
      ].map((r, i) => (
        <div key={i} className="grid grid-cols-12 gap-2 px-4 py-3 border-b border-white/5 items-center text-[9px]">
          <div className="col-span-2 font-bold text-white/80">{r.n}</div>
          <div className="col-span-4 truncate font-semibold text-white/70">{r.cust}</div>
          <div className="col-span-2"><span className="border border-white/20 rounded px-1.5 py-0.5 text-white/60 font-bold text-[8px]">DRAFT</span></div>
          <div className="col-span-2 text-right font-bold text-green-400">{r.t}</div>
          <div className="col-span-2 flex justify-end gap-2 text-white/40 pr-2">
            <Edit3 className="w-3 h-3 hover:text-white"/>
            <Mail className="w-3 h-3 hover:text-white"/>
          </div>
        </div>
      ))}
    </div>
  </div>
);

/* ============================================================
   MOCKUP 4: DRIVER PAYROLL
   ============================================================ */
const MockPayroll = () => (
  <div className="w-full bg-[#0A1120] text-[10px] font-sans flex flex-col h-full p-4 text-white">
    <div className="mb-4">
      <div className="font-bold text-[16px] text-white flex items-center gap-1"><DollarSign className="w-4 h-4 text-green-400"/> Driver Payroll</div>
      <div className="text-[9px] text-white/50">Calculate driver pay by trip legs</div>
    </div>
    <div className="border border-white/10 rounded-lg p-3 mb-4 bg-white/5 flex gap-3 items-end">
      <div className="flex-1">
        <label className="text-[8px] font-bold text-white/40 uppercase tracking-wide mb-1 block">Select Driver</label>
        <div className="h-7 border border-white/10 rounded bg-black/20 flex items-center px-2 text-white/70">Choose... <ChevronRight className="w-3 h-3 ml-auto rotate-90 text-white/40"/></div>
      </div>
      <div className="flex-1">
        <label className="text-[8px] font-bold text-white/40 uppercase tracking-wide mb-1 block">Pay Period</label>
        <div className="h-7 border border-white/10 rounded bg-black/20 flex items-center px-2 text-white/70">Bi-Weekly <ChevronRight className="w-3 h-3 ml-auto rotate-90 text-white/40"/></div>
      </div>
      <div className="h-7 px-3 bg-blue-600 text-white rounded font-bold flex items-center shadow-lg">Calculate</div>
    </div>
    <div className="grid grid-cols-4 gap-2 mb-4">
      {[
        { l: "DRIVER", v: "None", c: "text-white" },
        { l: "TRIPS", v: "0", c: "text-white" },
        { l: "GROSS", v: "$0.00", c: "text-purple-400" },
        { l: "NET", v: "$0.00", c: "text-green-400" },
      ].map((k, i) => (
        <div key={i} className="border border-white/10 rounded-lg p-2.5 bg-white/5">
          <div className="text-[8px] font-bold text-white/40 uppercase mb-1">{k.l}</div>
          <div className={`font-bold text-sm ${k.c}`}>{k.v}</div>
        </div>
      ))}
    </div>
    <div className="border border-white/10 rounded-lg overflow-hidden flex-1 bg-[#0A1120]">
      <div className="bg-white/5 px-3 py-2 font-bold text-white/60 text-[8px] uppercase border-b border-white/10 flex items-center gap-1">
        <Truck className="w-3 h-3 text-orange-400"/> Drivers Summary
      </div>
      {[
        { d: "John Doe", g: "$621.00", type: "Company Driver", tc: "bg-blue-500/20 text-blue-400", s: "ACTIVE", sc: "text-green-400 border-green-500/30" },
        { d: "Sarah M.", g: "$450.00", type: "Third-Party", tc: "bg-orange-500/20 text-orange-400", s: "ACTIVE", sc: "text-green-400 border-green-500/30" },
      ].map((r, i) => (
        <div key={i} className="grid grid-cols-12 gap-2 px-3 py-2.5 border-b border-white/5 items-center text-[9px] font-medium text-white/80">
          <div className="col-span-4 font-bold">{r.d}</div>
          <div className="col-span-3 font-bold text-blue-400">{r.g}</div>
          <div className="col-span-3"><span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${r.tc}`}>{r.type}</span></div>
          <div className="col-span-2 flex justify-end"><span className={`px-1.5 py-0.5 rounded border text-[8px] font-bold ${r.sc}`}>{r.s}</span></div>
        </div>
      ))}
    </div>
  </div>
);

/* ============================================================
   HEADER (Transparent dark mode)
   ============================================================ */
const Header = ({ onDemo }) => {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const links = [["Platform", "platform"], ["Modules", "modules"], ["How it works", "how"], ["Pricing", "pricing"], ["FAQ", "faq"]];
  const scrollTo = (id) => { document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); };

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? "backdrop-blur-xl border-b border-white/5 bg-[#020617]/80" : "bg-transparent"}`}>
      <div className="w-full px-6 lg:px-12 h-20 flex items-center justify-between">
        <Logo dark={false} />
        <div className="hidden lg:flex items-center gap-10">
          <nav className="flex items-center gap-8">
            {links.map(([label, id]) => (
              <button key={id} onClick={() => scrollTo(id)} className="text-[13px] font-medium transition-colors hover:text-white text-white/60">
                {label}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-6 border-l border-white/10 pl-6">
            <a href="/login" className="text-[13px] font-semibold text-white/80 hover:text-white transition-colors">Sign in</a>
            <Btn onClick={onDemo} size="md">Book a demo</Btn>
          </div>
        </div>
      </div>
    </header>
  );
};

/* ============================================================
   HERO (Futuristic Cyberpunk Look with Particles & Glass)
   ============================================================ */
const Hero = ({ onDemo }) => (
  <section className="relative pt-32 pb-24 lg:pt-40 lg:pb-32 overflow-hidden bg-[#020617]">
    
    {/* CSS for Animations */}
    <style>{`
      @keyframes pulse-slow { 0%, 100% { opacity: 0.1; } 50% { opacity: 0.3; } }
      @keyframes float-3d { 
        0%, 100% { transform: perspective(1000px) rotateY(-6deg) rotateX(3deg) translateY(0px); }
        50% { transform: perspective(1000px) rotateY(-6deg) rotateX(3deg) translateY(-12px); }
      }
      .bg-grid {
        background-size: 40px 40px;
        background-image: linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px),
                          linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px);
      }
    `}</style>

    {/* Background Gradients & Grid */}
    <div className="absolute inset-0 bg-grid pointer-events-none" />
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-cyan-500/10 blur-[150px] rounded-full pointer-events-none" />
    
    {/* Animated SVG Particle Network */}
    <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40 z-0" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(0,240,255,0.8)" />
          <stop offset="100%" stopColor="rgba(0,240,255,0)" />
        </radialGradient>
      </defs>
      {/* Connected lines */}
      <path d="M200,100 L400,300 L600,200 L900,500 L1200,300" stroke="rgba(0,240,255,0.15)" strokeWidth="1" fill="none" />
      <path d="M100,600 L300,400 L600,600 L1000,400" stroke="rgba(0,240,255,0.1)" strokeWidth="1" fill="none" />
      {/* Glowing Nodes */}
      <circle cx="400" cy="300" r="3" fill="#00F0FF" filter="url(#glow)" />
      <circle cx="600" cy="200" r="2" fill="#00F0FF" filter="url(#glow)" />
      <circle cx="900" cy="500" r="4" fill="#00F0FF" filter="url(#glow)" />
      <circle cx="300" cy="400" r="2" fill="#00F0FF" filter="url(#glow)" />
      <circle cx="1000" cy="400" r="3" fill="#00F0FF" filter="url(#glow)" />
    </svg>

    <div className="relative w-full max-w-[1500px] mx-auto px-6 lg:px-12 z-10">
      <div className="grid lg:grid-cols-[1.1fr_1fr] gap-12 lg:gap-8 items-center">
        
        {/* Left Side: Text & CTAs */}
        <div className="pt-8">
          <Reveal>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.14em] mb-6" style={{ background: "rgba(0,240,255,0.1)", color: T.teal, border: "1px solid rgba(0,240,255,0.3)", boxShadow: "0 0 20px rgba(0,240,255,0.15)" }}>
              <Zap className="w-3.5 h-3.5" /> Built for container drayage
            </div>
          </Reveal>
          <Reveal delay={60}>
            <h1 className="text-[44px] sm:text-[56px] lg:text-[72px] font-bold tracking-[-0.03em] leading-[1.05] text-white">
              Every container.<br />
              <span style={{ color: T.teal, textShadow: "0 0 30px rgba(0,240,255,0.3)" }}>Under control.</span>
            </h1>
          </Reveal>
          <Reveal delay={120}>
            <p className="mt-6 text-[16px] sm:text-[18px] leading-[1.7] max-w-lg" style={{ color: "rgba(255,255,255,0.6)" }}>
              Container tracking, dispatch, driver payroll, and billing — one platform built for drayage, not adapted from generic trucking software.
            </p>
          </Reveal>
          <Reveal delay={180}>
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <Btn onClick={onDemo} size="lg" className="text-[16px]">Book a demo</Btn>
              <Btn href="#platform" variant="outlineLight" size="lg" className="text-[16px]">See the platform <ArrowRight className="w-4 h-4 ml-1" /></Btn>
            </div>
          </Reveal>
          
          {/* Trust Logos moved into Hero */}
          <Reveal delay={240}>
            <div className="mt-14 pt-8 border-t border-white/10">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 mb-5">Trusted by top drayage fleets</div>
              <div className="flex flex-wrap gap-8 items-center opacity-40 grayscale">
                {["CARGO LOGISTICS", "NEXUS FREIGHT", "PORTLINE"].map((brand, i) => (
                  <div key={i} className="flex items-center gap-2 text-white font-bold text-sm tracking-widest">
                    <div className="w-4 h-4 rounded-sm border border-white flex items-center justify-center"><div className="w-1.5 h-1.5 bg-white rounded-full"/></div>
                    {brand}
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        {/* Right Side: 3D Floating Glass Mockup */}
        <Reveal delay={200}>
          <div className="relative w-full" style={{ perspective: "1200px" }}>
            {/* Neon Glow behind mockup */}
            <div className="absolute inset-0 rounded-3xl blur-[80px] opacity-40 pointer-events-none" style={{ background: "linear-gradient(135deg, rgba(0,240,255,0.4), rgba(139,92,246,0.3))" }} />
            
            {/* The Mockup with Float Animation */}
            <div className="relative w-full shadow-[0_0_50px_rgba(0,240,255,0.1)] rounded-xl border border-cyan-500/30" style={{ animation: "float-3d 8s ease-in-out infinite", transformStyle: "preserve-3d" }}>
              
              {/* Floating UI Elements around the mockup */}
              <div className="absolute -right-8 top-12 bg-[#0A1120]/80 backdrop-blur-md border border-cyan-500/30 rounded-lg p-2.5 shadow-xl flex items-center gap-2 z-20" style={{ transform: "translateZ(30px)" }}>
                <div className="w-6 h-6 rounded bg-green-500/20 flex items-center justify-center"><TrendingUp className="w-3.5 h-3.5 text-green-400"/></div>
                <div>
                  <div className="text-[9px] text-white/50 font-bold">Margin</div>
                  <div className="text-xs text-white font-bold">+14.2%</div>
                </div>
              </div>

              <div className="absolute -left-10 bottom-16 bg-[#0A1120]/80 backdrop-blur-md border border-cyan-500/30 rounded-lg p-2.5 shadow-xl flex items-center gap-2 z-20" style={{ transform: "translateZ(40px)" }}>
                <div className="w-6 h-6 rounded bg-cyan-500/20 flex items-center justify-center"><Container className="w-3.5 h-3.5 text-cyan-400"/></div>
                <div>
                  <div className="text-[9px] text-white/50 font-bold">Active</div>
                  <div className="text-xs text-white font-bold">147 Loads</div>
                </div>
              </div>

              {/* Render the Dark Mode Mockup */}
              <BrowserFrame title="Live Container Board">
                <MockContainerBoard />
              </BrowserFrame>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  </section>
);

/* ============================================================
   PROBLEM
   ============================================================ */
const Problem = () => (
  <section className="py-24" style={{ background: T.ink }}>
    <div className="w-full max-w-[1500px] mx-auto px-6 lg:px-12">
      <SectionHead light eyebrow="The drayage reality" title="Spreadsheets don't move containers." desc="Running drayage on disconnected tools means missed LFDs, unclear driver pay, and invoices that lag behind the work." />
      <div className="mt-16 grid md:grid-cols-3 gap-6">
        {[
          { i: Layers, t: "Scattered data", d: "Whiteboards, spreadsheets, text threads. Nothing talks to anything else, and dispatch chases updates all day." },
          { i: Timer, t: "Missed LFDs", d: "Last free day sneaks up because nobody can see which containers are close to incurring per-diem." },
          { i: FileText, t: "Lagging invoices", d: "PODs buried in email. Reconciliations in spreadsheets. Cash flow suffers while accounting plays catch-up." },
        ].map((p, i) => (
          <Reveal key={p.t} delay={i * 80}>
            <div className="h-full rounded-xl p-8 border transition-all hover:border-cyan-500/30" style={{ background: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.05)" }}>
              <div className="w-10 h-10 rounded-lg grid place-items-center mb-5" style={{ background: "rgba(239,68,68,0.1)" }}><p.i className="w-5 h-5 text-red-400" /></div>
              <h3 className="text-[16px] font-bold mb-2 text-white">{p.t}</h3>
              <p className="text-[14px] leading-relaxed text-white/50">{p.d}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

/* ============================================================
   PLATFORM (Dark Mode Bento Grid)
   ============================================================ */
const Platform = () => {
  const pillars = [
    { icon: Container, label: "Operations", items: ["Live Container Board", "Today & Tomorrow Dispatch", "Load builder with legs", "Pre-pull templates"] },
    { icon: Truck, label: "Fleet", items: ["Driver & Owner-Operator profiles", "Rate matrices & payroll", "Chassis tracking", "Truck maintenance log"] },
    { icon: Wallet, label: "Finance", items: ["Sequential invoice numbering", "GST/HST & multi-currency", "Export batches", "Revenue & margin analytics"] },
    { icon: ShieldCheck, label: "Administration", items: ["Role-based access", "Customer & terminal address book", "Timezone & email settings", "Full audit log"] },
  ];
  return (
    <section id="platform" className="py-24 border-y border-white/5" style={{ background: "#050B14" }}>
      <div className="w-full max-w-[1500px] mx-auto px-6 lg:px-12">
        <SectionHead light eyebrow="One platform" title="Everything your drayage team runs on." desc="Four connected pillars — replace the patchwork of tools your team works around today." />
        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {pillars.map((p, i) => (
            <Reveal key={p.label} delay={i * 60}>
              <div className="h-full rounded-xl p-6 border transition-all hover:-translate-y-1 hover:shadow-[0_10px_40px_-10px_rgba(0,240,255,0.1)]" style={{ background: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.05)" }}>
                <div className="w-10 h-10 rounded-lg grid place-items-center mb-4" style={{ background: "rgba(0,240,255,0.1)" }}><p.icon className="w-5 h-5 text-[#00F0FF]" /></div>
                <h3 className="text-[15px] font-bold mb-3 text-white">{p.label}</h3>
                <ul className="space-y-2.5">
                  {p.items.map((it) => (
                    <li key={it} className="flex items-start gap-2.5 text-[13px] leading-snug text-white/60"><Check className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#00F0FF]" strokeWidth={3} />{it}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ============================================================
   MODULES
   ============================================================ */
const Modules = () => {
  const modules = [
    { tag: "Dispatch Management", title: "Plan today and tomorrow without the whiteboard.", desc: "Time-slot dispatch boards with drag assignments, automatic copy-to-WhatsApp, and a driver view that updates in real time. Catch RV cut-offs before they happen.", bullets: ["Today & Tomorrow boards side-by-side", "RV Action Required alerts before cut-off", "Drag to reassign · Click to edit", "Appointment windows and driver availability at a glance"], mock: <MockDispatchBoard />, reverse: false },
    { tag: "Invoicing & Billing", title: "Invoice the day the container delivers.", desc: "Sequential invoice numbers, NET 30 terms, and GST/HST handling are built in. Quick Send by Customer lets you batch email invoices with their PODs in one click.", bullets: ["Auto-numbered invoices (INV-2024-0847 pattern)", "Quick Send by Customer with attached PODs", "GST/HST, tax-exempt, and multi-currency (CAD / USD)", "Export batches for QuickBooks & accounting"], mock: <MockInvoices />, reverse: true },
    { tag: "Payroll & Fleet", title: "Pay drivers correctly. See your margin clearly.", desc: "Owner-Operator rate matrices, company-driver payroll, and revenue-vs-cost analysis — per load, per customer, per driver, per lane.", bullets: ["Owner-Operator & company-driver payroll in one place", "Bi-weekly or custom pay periods", "Gross vs Net calculations per driver", "Export-ready reports for accounting"], mock: <MockPayroll />, reverse: false },
  ];

  return (
    <section id="modules" className="py-24" style={{ background: T.ink }}>
      <div className="w-full max-w-[1500px] mx-auto px-6 lg:px-12">
        <SectionHead light eyebrow="Deep dive" title="The core modules — built for real drayage days." desc="Each module was designed by watching real dispatchers, accountants, and owners do the work." />
        <div className="mt-20 space-y-24">
          {modules.map((m, i) => (
            <Reveal key={m.tag}>
              <div className={`grid lg:grid-cols-2 gap-12 lg:gap-16 items-center ${m.reverse ? "lg:[&>*:first-child]:order-2" : ""}`}>
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-[0.14em] mb-4" style={{ background: "rgba(0,240,255,0.1)", color: T.teal }}>{m.tag}</div>
                  <h3 className="text-[28px] sm:text-[34px] lg:text-[40px] font-bold tracking-[-0.02em] leading-[1.15] text-white">{m.title}</h3>
                  <p className="mt-4 text-[16px] leading-relaxed max-w-lg text-white/50">{m.desc}</p>
                  <ul className="mt-8 space-y-3">
                    {m.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-3 text-[15px] text-white/80">
                        <div className="w-5 h-5 rounded-full grid place-items-center flex-shrink-0 mt-0.5" style={{ background: "rgba(0,240,255,0.1)" }}><Check className="w-3.5 h-3.5 text-[#00F0FF]" strokeWidth={3} /></div>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="relative">
                  <div className="absolute -inset-4 rounded-2xl blur-[50px] opacity-20" style={{ background: "radial-gradient(circle, rgba(0,240,255,0.4), transparent)" }} />
                  <div className="relative">
                    <BrowserFrame title={m.tag}>{m.mock}</BrowserFrame>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ============================================================
   HOW IT WORKS & WHO IT'S FOR
   ============================================================ */
const HowItWorks = () => {
  const steps = [
    { n: "01", t: "Import your data", d: "Upload customers, terminals, drivers, and open loads from Excel or CSV. NexDray auto-maps the columns." },
    { n: "02", t: "Plan & dispatch", d: "Build loads with live distance, apply pre-pull templates, assign drivers, and push to WhatsApp in a tap." },
    { n: "03", t: "Track every stage", d: "Follow grounded → in-yard → dropped → ready → terminated with LFD alerts before per-diem kicks in." },
    { n: "04", t: "Invoice & get paid", d: "Approve charges, generate a numbered invoice, export to QuickBooks, and email the customer — all inside NexDray." },
  ];
  return (
    <section id="how" className="py-24 border-t border-white/5" style={{ background: "#050B14" }}>
      <div className="w-full max-w-[1500px] mx-auto px-6 lg:px-12">
        <SectionHead light eyebrow="Simple workflow" title="Live in hours, not weeks." desc="No install, no migration team, no training week. Four steps from spreadsheet chaos to a single source of truth." />
        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 70}>
              <div className="relative h-full rounded-xl p-8 border border-white/5 bg-white/5 hover:bg-white/10 transition-colors">
                <div className="w-12 h-12 rounded-xl grid place-items-center text-[15px] font-bold mb-6 bg-[#00F0FF] text-[#020617] shadow-[0_0_15px_rgba(0,240,255,0.4)]">{s.n}</div>
                <h3 className="text-[17px] font-bold mb-2 text-white">{s.t}</h3>
                <p className="text-[14px] leading-relaxed text-white/50">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

const WhoFor = () => {
  const roles = [
    { icon: Briefcase, t: "Owners", d: "See the true margin of the business — per lane, per customer, per truck." },
    { icon: Calendar, t: "Dispatchers", d: "Plan Today & Tomorrow without a whiteboard and dispatch to WhatsApp in a tap." },
    { icon: UserCheck, t: "Drivers", d: "Clean assignments, clear stops, POD capture — no more screenshots." },
    { icon: Receipt, t: "Accounting", d: "Sequential invoices, GST/HST, PODs, and QuickBooks-ready exports." },
  ];
  return (
    <section className="py-24" style={{ background: T.ink }}>
      <div className="w-full max-w-[1500px] mx-auto px-6 lg:px-12">
        <SectionHead light eyebrow="Who it's for" title="Built for every seat in the operation." desc="One shared platform — each role sees exactly what they need, nothing they don't." />
        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {roles.map((r, i) => (
            <Reveal key={r.t} delay={i * 70}>
              <div className="h-full rounded-xl p-8 border border-white/5 bg-white/5 hover:border-cyan-500/30 transition-all">
                <div className="w-10 h-10 rounded-lg grid place-items-center mb-5 bg-[#00F0FF]/10"><r.icon className="w-5 h-5 text-[#00F0FF]" /></div>
                <h3 className="text-[16px] font-bold mb-2 text-white">{r.t}</h3>
                <p className="text-[14px] leading-relaxed text-white/50">{r.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ============================================================
   TESTIMONIALS
   ============================================================ */
const Testimonials = () => {
  const quotes = [
    { q: "We cut dispatch time by 60%. The Today & Tomorrow boards are the first thing every dispatcher opens in the morning.", n: "Operations Manager", r: "Mid-size drayage company · Ontario" },
    { q: "Invoice numbers, tax handling, and NET 30 are built in. Our accounting team saves hours every week.", n: "Accounting Lead", r: "Drayage operator · Vancouver" },
    { q: "The owner-operator rate matrix alone paid for the subscription. No more arguing about which rate applied.", n: "Company Owner", r: "Family-run drayage · Alberta" },
  ];
  return (
    <section className="py-24 border-t border-white/5" style={{ background: "#050B14" }}>
      <div className="w-full max-w-[1500px] mx-auto px-6 lg:px-12">
        <SectionHead light eyebrow="Trusted by operators" title="Real results from real drayage teams." />
        <div className="mt-16 grid md:grid-cols-3 gap-6">
          {quotes.map((t, i) => (
            <Reveal key={i} delay={i * 80}>
              <div className="h-full rounded-xl p-8 flex flex-col bg-white/[0.02] border border-white/5 hover:border-white/10 transition-colors">
                <div className="flex gap-1 mb-5">{[...Array(5)].map((_, j) => <Star key={j} className="w-4 h-4 fill-current text-[#00F0FF]" />)}</div>
                <p className="text-[16px] leading-relaxed mb-6 flex-1 text-white/80">"{t.q}"</p>
                <div className="pt-4 border-t border-white/10">
                  <div className="text-[14px] font-bold text-white">{t.n}</div>
                  <div className="text-[12px] mt-1 text-white/40">{t.r}</div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ============================================================
   PRICING (Custom Quote)
   ============================================================ */
const Pricing = ({ onDemo }) => {
  const plans = [
    { name: "Launch", price: "Custom", tag: "For smaller fleets up to 150 containers/mo", items: ["Container Board & Loads", "Today & Tomorrow Dispatch", "Up to 5 users", "Role-based permissions", "Email support"] },
    { name: "Scale", price: "Custom", tag: "For growing fleets up to 500 containers/mo", featured: true, items: ["Everything in Launch", "Invoicing & Export Batches", "Driver Payroll & Owner-Operator rates", "Analytics & lane margin", "Up to 15 users", "Priority email & chat support"] },
    { name: "Enterprise", price: "Tailored", tag: "For complex, multi-terminal operations", items: ["Everything in Scale", "Unlimited users & terminals", "Dedicated onboarding & data migration", "Custom invoice & POD templates", "Direct line to product roadmap", "SLA-backed support"] },
  ];
  return (
    <section id="pricing" className="py-24" style={{ background: T.ink }}>
      <div className="w-full max-w-[1200px] mx-auto px-6 lg:px-12">
        <SectionHead light eyebrow="Pricing" title="Plans that scale with your operation." desc="Every operation is unique. Book a quick call and we'll build a package based on your container volume and team size." />
        <div className="mt-16 grid lg:grid-cols-3 gap-6">
          {plans.map((p, i) => (
            <Reveal key={p.name} delay={i * 70}>
              <div className="h-full rounded-2xl p-8 flex flex-col relative" style={{ background: p.featured ? "rgba(0,240,255,0.05)" : "rgba(255,255,255,0.02)", border: `1px solid ${p.featured ? "rgba(0,240,255,0.3)" : "rgba(255,255,255,0.08)"}`, boxShadow: p.featured ? "0 0 40px -10px rgba(0,240,255,0.15)" : "none" }}>
                {p.featured && <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.14em] whitespace-nowrap bg-[#00F0FF] text-[#020617] shadow-[0_0_15px_rgba(0,240,255,0.5)]">Most popular</div>}
                <h3 className="text-[13px] font-bold uppercase tracking-[0.14em] mb-4 text-white/50">{p.name}</h3>
                <div className="flex flex-col mb-2">
                  <span className="text-[36px] font-bold tracking-[-0.02em] text-white">{p.price}</span>
                </div>
                <div className="text-[13px] mb-7 h-10 text-white/50">{p.tag}</div>
                <ul className="space-y-3 mb-8 flex-1">
                  {p.items.map((it) => (
                    <li key={it} className="flex items-start gap-2.5 text-[13.5px] text-white/80">
                      <Check className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#00F0FF]" strokeWidth={3} />{it}
                    </li>
                  ))}
                </ul>
                <Btn onClick={onDemo} variant={p.featured ? "primary" : "outlineLight"} className="w-full">{p.name === "Enterprise" ? "Contact Sales" : "Get a Quote"}</Btn>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ============================================================
   FAQ
   ============================================================ */
const FAQ = () => {
  const faqs = [
    { q: "How long does onboarding take?", a: "Most teams are live in under a week. You upload your customers, terminals, drivers, and open loads from Excel or CSV — NexDray auto-maps the columns." },
    { q: "Can we import from our existing spreadsheets?", a: "Yes. NexDray accepts Excel and CSV imports for customers, terminals, drivers, and loads. If your data is in a legacy TMS, we'll help you build a mapping." },
    { q: "Does NexDray handle GST/HST and multi-currency?", a: "Yes. Invoices support GST/HST, tax-exempt customers, and both CAD and USD. Sequential invoice numbering and NET 30 terms are built in." },
    { q: "What does driver payroll include?", a: "Owner-Operator rate matrices, company-driver payroll, fuel efficiency tracking, and per-load cost calculation — all visible per driver and per lane." },
  ];
  const [open, setOpen] = useState(null);
  return (
    <section id="faq" className="py-24 border-t border-white/5" style={{ background: "#050B14" }}>
      <div className="w-full max-w-[800px] mx-auto px-6 lg:px-8">
        <SectionHead light eyebrow="FAQ" title="Questions operators ask before switching." />
        <div className="mt-12 divide-y rounded-xl bg-white/5 border border-white/10" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
          {faqs.map((f, i) => (
            <div key={i}>
              <button onClick={() => setOpen(open === i ? null : i)} className="w-full flex items-center justify-between px-6 py-5 text-left transition-colors hover:bg-white/5">
                <span className="text-[15px] font-semibold pr-4 text-white">{f.q}</span>
                <ChevronRight className="w-4 h-4 flex-shrink-0 transition-transform duration-200 text-white/40" style={{ transform: open === i ? "rotate(90deg)" : "rotate(0)" }} />
              </button>
              {open === i && <div className="px-6 pb-5 -mt-1"><p className="text-[14px] leading-relaxed text-white/50">{f.a}</p></div>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ============================================================
   FINAL CTA & FOOTER
   ============================================================ */
const FinalCTA = ({ onDemo }) => (
  <section className="py-24 relative overflow-hidden" style={{ background: T.ink }}>
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#00F0FF]/10 blur-[120px] rounded-full pointer-events-none" />
    <div className="relative w-full max-w-[800px] mx-auto px-6 text-center z-10">
      <Reveal>
        <h2 className="text-[32px] sm:text-[44px] lg:text-[52px] font-bold tracking-[-0.03em] text-white leading-[1.1]">Ready to run drayage on one platform?</h2>
        <p className="mt-5 text-[17px] max-w-lg mx-auto leading-relaxed text-white/50">Join the teams who've replaced spreadsheets, whiteboards, and disconnected tools with a single source of truth.</p>
        <div className="mt-9 flex flex-col sm:flex-row justify-center gap-4">
          <Btn onClick={onDemo} size="lg" className="text-[16px]">Book a demo</Btn>
          <Btn href="mailto:support@nexdray.com" variant="outlineLight" size="lg" className="text-[16px]"><Mail className="w-4 h-4" /> Contact sales</Btn>
        </div>
      </Reveal>
    </div>
  </section>
);

const Footer = () => (
  <footer style={{ background: "#020617" }}>
    <div className="w-full max-w-[1500px] mx-auto px-6 lg:px-12 py-16">
      <div className="grid md:grid-cols-4 gap-10">
        <div className="md:col-span-2">
          <Logo dark={false} />
          <p className="mt-5 text-[14px] leading-relaxed max-w-sm text-white/40">The operating system for container drayage — dispatch, tracking, payroll, billing, and analytics in one platform.</p>
        </div>
        <div>
          <h4 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white mb-5">Product</h4>
          <ul className="space-y-3">
            {["Container Board", "Dispatch", "Invoicing", "Payroll", "Analytics"].map((l) => (
              <li key={l}><a href="#modules" className="text-[13.5px] transition-colors hover:text-white text-white/40">{l}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white mb-5">Contact</h4>
          <ul className="space-y-3">
            <li><a href="mailto:support@nexdray.com" className="text-[13.5px] transition-colors hover:text-white inline-flex items-center gap-2 text-white/40"><Mail className="w-4 h-4" /> support@nexdray.com</a></li>
            <li><a href="/login" className="text-[13.5px] transition-colors hover:text-white text-white/40">Sign in</a></li>
          </ul>
        </div>
      </div>
      <div className="mt-12 pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4 border-white/5">
        <p className="text-[12px] text-white/30">© {new Date().getFullYear()} NexDray Logistics Inc.</p>
        <p className="text-[12px] text-white/30">Built for container drayage.</p>
      </div>
    </div>
  </footer>
);

/* ============================================================
   DEMO MODAL
   ============================================================ */
const DemoModal = ({ onClose }) => {
  const [form, setForm] = useState({ name: "", email: "", company: "", containers: "", message: "" });
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  const submit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`NexDray demo — ${form.company}`);
    const body = encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\nCompany: ${form.company}\nContainers / mo: ${form.containers}\n\n${form.message || "Please schedule a demo."}`);
    window.location.href = `mailto:support@nexdray.com?subject=${subject}&body=${body}`;
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center p-4 backdrop-blur-md" style={{ background: "rgba(2,6,23,0.8)" }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="relative w-full max-w-md rounded-2xl p-8 bg-[#0A1120] border border-white/10 shadow-[0_0_50px_rgba(0,240,255,0.1)]">
        <button onClick={onClose} className="absolute right-4 top-4 p-1.5 rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-colors"><X className="w-5 h-5" /></button>
        <div className="w-12 h-12 rounded-lg grid place-items-center mb-5 bg-[#00F0FF]/10"><Calendar className="w-6 h-6 text-[#00F0FF]" /></div>
        <h2 className="text-[20px] font-bold text-white">Book a NexDray demo</h2>
        <p className="mt-2 text-[14px] text-white/50">Tell us about your operation — we'll arrange a walkthrough.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <input required placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full h-11 px-3.5 rounded-lg text-[14px] border outline-none bg-black/30 border-white/10 text-white placeholder-white/30 focus:border-cyan-500 transition-colors" />
          <input required type="email" placeholder="Work email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full h-11 px-3.5 rounded-lg text-[14px] border outline-none bg-black/30 border-white/10 text-white placeholder-white/30 focus:border-cyan-500 transition-colors" />
          <input required placeholder="Company name" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="w-full h-11 px-3.5 rounded-lg text-[14px] border outline-none bg-black/30 border-white/10 text-white placeholder-white/30 focus:border-cyan-500 transition-colors" />
          <input placeholder="Containers per month (approx.)" value={form.containers} onChange={(e) => setForm({ ...form, containers: e.target.value })} className="w-full h-11 px-3.5 rounded-lg text-[14px] border outline-none bg-black/30 border-white/10 text-white placeholder-white/30 focus:border-cyan-500 transition-colors" />
          <textarea rows={3} placeholder="Anything we should know?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg text-[14px] border outline-none bg-black/30 border-white/10 text-white placeholder-white/30 focus:border-cyan-500 transition-colors resize-none" />
          <Btn type="submit" className="w-full h-11 text-[15px]">Continue <ArrowRight className="w-4 h-4" /></Btn>
        </form>
      </div>
    </div>
  );
};

/* ============================================================
   MAIN
   ============================================================ */
export default function MarketingSite() {
  const [demoOpen, setDemoOpen] = useState(false);
  useEffect(() => {
    document.title = "NexDray — The Operating System for Container Drayage";
  }, []);

  return (
    <div className="min-h-screen antialiased font-sans bg-[#020617] text-white selection:bg-[#00F0FF]/30">
      <Header onDemo={() => setDemoOpen(true)} />
      <main>
        <Hero onDemo={() => setDemoOpen(true)} />
        <Problem />
        <Platform />
        <Modules />
        <HowItWorks />
        <WhoFor />
        <Testimonials />
        <Pricing onDemo={() => setDemoOpen(true)} />
        <FAQ />
        <FinalCTA onDemo={() => setDemoOpen(true)} />
      </main>
      <Footer />
      {demoOpen && <DemoModal onClose={() => setDemoOpen(false)} />}
    </div>
  );
}