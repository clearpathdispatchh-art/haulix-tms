import React, { useState, useEffect, useRef } from "react";
import {
  Truck, Package, MapPin, CheckCircle, ArrowRight, Menu, X, Mail,
  Clock, Shield, Zap, BarChart3, Globe, Layers, Anchor, Ship,
  Calendar, DollarSign, Send, Loader2, AlertCircle, Container,
  Route, ChevronRight, ChevronDown, PlayCircle, Activity, ArrowRightLeft,
  FileText, Users, Settings, ShieldCheck, Box, Target, Check,
  Lock, EyeOff, Building, ArrowUpRight, Wrench, HelpCircle,
  Map, Navigation, ClipboardCheck, History, Terminal, Search,
  Database, Cpu, TrendingUp, UserCheck, Play, Phone, ExternalLink,
  Star, Quote, Award, Clock3, CalendarDays, Wallet, Link, CircleDot,
  FileCheck, Gauge, CalendarClock
} from "lucide-react";

// ==========================================
// 0. DESIGN SYSTEM & UTILITIES
// ==========================================
const COLORS = {
  navy: "#0B1220",
  teal: "#00B5B5",
  tealHover: "#009A9A",
  bgLight: "#F8FAFC",
  textDark: "#0F172A",
  textMuted: "#64748B"
};

// Scroll to top on route change
const ScrollToTop = ({ path }) => {
  useEffect(() => { window.scrollTo(0, 0); }, [path]);
  return null;
};

// Simple Reveal Animation on Scroll
const Reveal = ({ children, delay = 0, className = "" }) => {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => { if (ref.current) observer.unobserve(ref.current); };
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translateY(0)" : "translateY(24px)",
        transition: `opacity 700ms ease ${delay}ms, transform 700ms ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
};

// ==========================================
// 1. SHARED COMPONENTS
// ==========================================

const Logo = ({ light = false }) => (
  <a href="/" className="flex items-center gap-3 group">
    <img
      src="/nexdray-logo.png"
      alt="NexDray"
      className="w-10 h-10 object-contain transition-transform group-hover:scale-105"
      onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
    />
    <div className="hidden w-10 h-10 rounded-xl bg-[#00B5B5] items-center justify-center text-white font-black" style={{ display: "none" }}>N</div>
    <span className={`text-xl font-black tracking-tight ${light ? "text-slate-900" : "text-white"}`}>NexDray</span>
  </a>
);

const Button = ({ children, variant = "primary", className = "", href, onClick, icon: Icon, type = "button" }) => {
  const baseStyle = "inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition-all duration-200 active:scale-95";
  const variants = {
    primary: "bg-[#00B5B5] text-[#06131B] hover:bg-[#20c7c7] shadow-sm",
    secondary: "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-sm",
    outline: "bg-transparent text-slate-700 border-2 border-[#00B5B5] hover:bg-[#00B5B5] hover:text-white",
    dark: "bg-[#0B1220] text-white hover:bg-slate-800"
  };
  const Comp = href ? "a" : "button";
  return (
    <Comp href={href} type={type} onClick={onClick} className={`${baseStyle} ${variants[variant]} ${className}`}>
      {children}
      {Icon && <Icon className="w-4 h-4 ml-1" />}
    </Comp>
  );
};

const SectionHeader = ({ badge, title, description, light = false, align = "center" }) => (
  <div className={`max-w-3xl mx-auto mb-16 ${align === "center" ? "text-center" : "text-left"}`}>
    {badge && (
      <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-widest mb-6 ${light ? "bg-[#00B5B5]/10 text-[#00B5B5]" : "bg-[#00B5B5]/10 text-[#00B5B5] border border-[#00B5B5]/20"}`}>
        {badge}
      </span>
    )}
    <h2 className={`text-3xl md:text-5xl font-light tracking-tight mb-4 ${light ? "text-slate-900" : "text-white"}`}>{title}</h2>
    <p className={`text-lg md:text-xl font-medium leading-relaxed ${light ? "text-slate-600" : "text-slate-400"}`}>{description}</p>
  </div>
);

const Header = ({ onDemo, path, onNavigate }) => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    { name: "Why NexDray", path: "/about" },
    { name: "Platform", path: "/features", hasDropdown: true, items: [
      { name: "Container Management", path: "/features/container-management" },
      { name: "Dispatch Management", path: "/features/dispatch" },
      { name: "Driver Management", path: "/features/drivers" },
      { name: "Equipment Management", path: "/features/equipment" },
      { name: "Billing & Invoicing", path: "/features/billing" },
      { name: "Analytics & Reporting", path: "/features/analytics" },
    ]},
    { name: "Pricing", path: "/pricing" },
    { name: "Resources", path: "/resources" },
    { name: "Company", path: "/contact", hasDropdown: true, items: [
      { name: "About Us", path: "/about" },
      { name: "Contact", path: "/contact" },
    ]},
  ];

  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${isScrolled ? "bg-white/90 backdrop-blur-xl border-b border-slate-200 shadow-sm" : "bg-transparent"}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <div onClick={() => onNavigate("/")} className="cursor-pointer">
          <Logo light={!isScrolled && path === "/"} />
        </div>

        <nav className="hidden lg:flex items-center gap-8">
          {navItems.map((item) => (
            <div key={item.name} className="relative group">
              <button
                onClick={() => onNavigate(item.path)}
                className={`text-sm font-bold transition-colors flex items-center gap-1 ${isScrolled || path !== "/" ? "text-slate-800 hover:text-[#00B5B5]" : "text-white/90 hover:text-white"}`}
              >
                {item.name}
                {item.hasDropdown && <ChevronDown className="w-3 h-3" />}
              </button>
              {item.hasDropdown && (
                <div className="absolute top-full left-0 w-64 bg-white border border-slate-100 shadow-xl rounded-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 mt-2">
                  <div className="p-2 flex flex-col">
                    {item.items.map(subItem => (
                      <button
                        key={subItem.name}
                        onClick={() => onNavigate(subItem.path)}
                        className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 rounded-lg text-left"
                      >
                        {subItem.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-4">
          <button onClick={() => onNavigate("/?login=true")} className={`text-sm font-bold transition-colors px-2 ${isScrolled || path !== "/" ? "text-slate-800 hover:text-[#00B5B5]" : "text-white/90 hover:text-white"}`}>
            Login
          </button>
          <Button onClick={onDemo} className="px-6 py-2.5">Book a Demo</Button>
        </div>

        {/* Mobile Menu Button */}
        <button className="lg:hidden p-2 text-slate-800">
          <Menu className="w-6 h-6" />
        </button>
      </div>
    </header>
  );
};

// ==========================================
// 2. REALISTIC PRODUCT MOCKUPS (Simulated Screenshots)
// ==========================================

const MockupContainerBoard = () => (
  <div className="w-full bg-[#0B1220] rounded-xl border border-slate-700/50 shadow-2xl overflow-hidden flex flex-col font-sans relative">
    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#00B5B5] to-blue-500" />
    <div className="h-10 bg-[#111927] border-b border-slate-700/50 flex items-center px-4 justify-between">
      <div className="flex items-center gap-2 text-[10px] font-bold text-slate-300">
        <Container className="w-3 h-3 text-[#00B5B5]"/> Live Container Board
      </div>
      <div className="flex gap-1.5">
        <div className="w-2.5 h-2.5 rounded-full bg-red-500/80"></div>
        <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80"></div>
        <div className="w-2.5 h-2.5 rounded-full bg-green-500/80"></div>
      </div>
    </div>
    <div className="p-4 flex-1">
      <div className="flex justify-between items-center mb-4">
        <div className="flex gap-2">
          <div className="bg-[#00B5B5]/20 text-[#00B5B5] border border-[#00B5B5]/30 rounded-md px-3 py-1 text-[9px] font-bold">All Active</div>
          <div className="bg-[#1e293b] text-slate-400 rounded-md px-3 py-1 text-[9px] font-bold">Import</div>
          <div className="bg-[#1e293b] text-slate-400 rounded-md px-3 py-1 text-[9px] font-bold">Export</div>
        </div>
        <div className="bg-[#00B5B5] text-[#06131B] rounded-md px-3 py-1 text-[9px] font-bold">+ New Load</div>
      </div>
      <div className="grid grid-cols-4 gap-2 mb-4">
        {[ 'Total', 'In Transit', 'At Cust', 'Terminated' ].map((l, i) => (
          <div key={i} className="bg-[#111927] border border-slate-700/50 p-2 rounded-lg">
            <div className="text-[8px] font-bold text-slate-500 uppercase">{l}</div>
            <div className="text-sm font-black text-white">{['124','45','23','56'][i]}</div>
          </div>
        ))}
      </div>
      <div className="bg-[#111927] border border-slate-700/50 rounded-lg overflow-hidden">
         {[
           { c: 'MSCU 1234567', s: 'In Yard', col: 'bg-blue-500/20 text-blue-400' },
           { c: 'CMAU 9876543', s: 'Dropped', col: 'bg-amber-500/20 text-amber-400' },
           { c: 'HLXU 4567890', s: 'Terminated', col: 'bg-emerald-500/20 text-emerald-400' }
         ].map((r, i) => (
           <div key={i} className="flex justify-between p-2.5 border-b border-slate-700/50 last:border-0 text-xs">
             <span className="font-bold text-[#00B5B5]">{r.c}</span>
             <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${r.col}`}>{r.s}</span>
           </div>
         ))}
      </div>
    </div>
  </div>
);

const MockupDispatchBoard = () => (
  <div className="w-full bg-[#0B1220] rounded-xl border border-slate-700/50 shadow-2xl overflow-hidden flex flex-col font-sans">
    <div className="h-10 bg-[#111927] border-b border-slate-700/50 flex items-center px-4 justify-between">
      <div className="text-[10px] font-bold text-slate-300 flex items-center gap-2"><Calendar className="w-3 h-3 text-[#00B5B5]"/> Today's Dispatch</div>
      <div className="text-[9px] font-bold text-[#00B5B5]">Oct 24, 2024</div>
    </div>
    <div className="p-4 flex-1">
      {[
        { time: "08:00 AM", driver: "John Doe", truck: "TRK-101", load: "MSCU 1234567", status: "En Route" },
        { time: "10:30 AM", driver: "Mike Smith", truck: "TRK-204", load: "CMAU 9876543", status: "Dispatched" },
        { time: "01:00 PM", driver: "Sarah Lee", truck: "TRK-109", load: "HLXU 4567890", status: "Pending" }
      ].map((slot, i) => (
        <div key={i} className="bg-[#111927] border border-slate-700/50 p-3 rounded-lg flex items-center justify-between mb-2">
          <div className="w-12 text-[9px] font-bold text-slate-500">{slot.time}</div>
          <div className="flex-1 grid grid-cols-4 gap-2 text-[10px]">
            <div className="font-bold text-white">{slot.driver}</div>
            <div className="text-slate-500">{slot.truck}</div>
            <div className="text-[#00B5B5] font-bold">{slot.load}</div>
            <div className={`font-bold ${slot.status === 'En Route' ? 'text-blue-400' : slot.status === 'Dispatched' ? 'text-amber-400' : 'text-slate-500'}`}>{slot.status}</div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// ==========================================
// 3. PAGE COMPONENTS
// ==========================================

function HomePage({ onDemo, onNavigate }) {
  return (
    <div className="bg-[#0B1220] min-h-screen text-slate-300 selection:bg-[#00B5B5]/30 font-sans overflow-hidden">
      {/* HERO SECTION - DARK PRODUCT-FIRST */}
      <section className="relative pt-32 pb-24 lg:pt-48 lg:pb-32">
        {/* Abstract Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
          <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-[#00B5B5]/10 blur-[120px] rounded-full" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-600/10 blur-[100px] rounded-full" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            {/* Left Content */}
            <div className="w-full lg:w-1/2 text-left z-10">
              <Reveal>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold text-slate-300 uppercase tracking-widest mb-6">
                  <Zap className="w-3 h-3 text-[#00B5B5]" /> The Operating System for Container Drayage
                </div>
              </Reveal>
              <Reveal delay={100}>
                <h1 className="text-5xl lg:text-7xl font-black text-white tracking-tight leading-[1.1] mb-6">
                  Every Container.<br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00B5B5] to-blue-400">Every Move. Under Control.</span>
                </h1>
              </Reveal>
              <Reveal delay={200}>
                <p className="text-lg text-slate-400 font-medium leading-relaxed mb-8 max-w-lg">
                  Manage container tracking, dispatch operations, drivers, equipment, and billing from one centralized platform designed specifically for container drayage businesses.
                </p>
              </Reveal>
              <Reveal delay={300}>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <Button onClick={onDemo} className="w-full sm:w-auto px-8 py-4 text-base bg-[#00B5B5] text-[#06131B] hover:bg-[#20c7c7]">
                    Schedule a Demo
                  </Button>
                  <Button onClick={() => onNavigate("/features")} variant="outline" className="w-full sm:w-auto px-8 py-4 text-base text-white border-white/20 hover:bg-white/5 hover:border-white/40">
                    Explore the Platform
                  </Button>
                </div>
              </Reveal>
            </div>

            {/* Right Product Visual (The Hero) */}
            <div className="w-full lg:w-1/2 relative z-10">
              <Reveal delay={400}>
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-tr from-[#00B5B5]/20 to-transparent blur-2xl rounded-full" />
                  <div className="relative bg-[#0A101E] rounded-2xl p-2 border border-slate-700/50 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                    <MockupContainerBoard />
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* SOCIAL PROOF / TRUST BAR */}
      <section className="py-10 border-y border-white/5 bg-[#0A101E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6">Trusted by modern drayage operators</p>
          <div className="flex flex-wrap justify-center items-center gap-8 lg:gap-16 opacity-50 grayscale">
            {/* Placeholder for Client Logos */}
            <div className="flex items-center gap-2 text-white font-bold text-xl"><Box className="w-6 h-6" /> LOGISTICS CO.</div>
            <div className="flex items-center gap-2 text-white font-bold text-xl"><Ship className="w-6 h-6" /> DRAYAGE INC.</div>
            <div className="flex items-center gap-2 text-white font-bold text-xl"><Anchor className="w-6 h-6" /> PORT HAULERS</div>
            <div className="flex items-center gap-2 text-white font-bold text-xl"><Truck className="w-6 h-6" /> FREIGHT LLC</div>
          </div>
        </div>
      </section>

      {/* PROBLEM / SOLUTION SNAPSHOT */}
      <section className="py-24 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            light
            badge="The Challenge"
            title="Drayage Operations Are Complex. Your Software Shouldn't Be."
            description="Managing hundreds of moving parts every day shouldn't depend on disconnected spreadsheets and manual updates."
          />
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Layers, title: "Disconnected Systems", desc: "Data scattered across whiteboards, spreadsheets, and text messages leads to missed LFDs and lost revenue." },
              { icon: Clock, title: "Poor Visibility", desc: "Not knowing exactly where a container is or when a driver will arrive creates chaos for your dispatch team." },
              { icon: FileText, title: "Delayed Billing", desc: "Reconciling charges, waiting on PODs, and manually building invoices slows down your cash flow." },
            ].map((item, i) => (
              <Reveal key={i} delay={i * 100}>
                <div className="p-8 rounded-2xl bg-white border border-slate-200 h-full">
                  <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center mb-6">
                    <item.icon className="w-6 h-6 text-red-500" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">{item.title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* THE SOLUTION (Dark Section with Product Shot) */}
      <section className="py-24 bg-[#0B1220]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <Reveal>
              <div>
                <h2 className="text-[#00B5B5] font-bold tracking-widest uppercase text-sm mb-4">The Solution</h2>
                <h3 className="text-3xl md:text-5xl font-light text-white mb-6 leading-tight">One Platform. Complete Drayage Visibility.</h3>
                <p className="text-lg text-slate-400 leading-relaxed mb-8">NexDray centralizes container operations and simplifies daily workflows, giving you total control over your fleet.</p>
                <ul className="space-y-4">
                  {["Specialized drayage workflows", "Real-time dispatch coordination", "Automated billing and invoicing"].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-white font-medium"><CheckCircle className="w-5 h-5 text-[#00B5B5]" /> {item}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal delay={200}>
              <div className="relative">
                <div className="absolute inset-0 bg-[#00B5B5]/10 blur-[100px] rounded-full" />
                <div className="relative bg-[#0A101E] rounded-2xl p-2 border border-slate-700/50 shadow-2xl">
                  <MockupDispatchBoard />
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* CORE FEATURES GRID */}
      <section className="py-24 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            light
            badge="Platform Features"
            title="Everything you need to scale."
            description="A comprehensive suite built specifically for drayage operations."
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: Box, title: "Container Management", desc: "Track every container from pickup to final termination. Monitor ETA, LFD, yard status, and delivery." },
              { icon: Calendar, title: "Smart Dispatch Board", desc: "Assign loads, manage deliveries, monitor driver assignments, and organize daily dispatch operations." },
              { icon: Wrench, title: "Equipment Management", desc: "Manage trucks, chassis, maintenance schedules, equipment availability, and shop status." },
              { icon: Users, title: "Driver Management", desc: "Organize driver assignments, operational updates, and delivery progress." },
              { icon: FileText, title: "Billing & Invoicing", desc: "Track operational charges, generate invoices, and manage billing information in one place." },
              { icon: BarChart3, title: "Operational Analytics", desc: "Get visibility into daily operations, container movements, equipment utilization, and performance." }
            ].map((f, i) => (
              <Reveal key={i} delay={i * 50}>
                <div className="p-8 rounded-2xl bg-white border border-slate-200 hover:border-[#00B5B5]/50 hover:shadow-lg transition-all group h-full">
                  <div className="w-12 h-12 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <f.icon className="w-6 h-6 text-[#00B5B5]" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">{f.title}</h3>
                  <p className="text-slate-600 leading-relaxed text-sm">{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* WHO WE SERVE */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            light
            title="Who We Serve"
            description="Built for the entire drayage team."
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: "Drayage Fleet Owners", img: "https://images.unsplash.com/photo-1586528116311-ad8ed7c813a2?auto=format&fit=crop&w=800&q=80", desc: "Complete fleet visibility and operational control." },
              { title: "Dispatch Teams", img: "https://images.unsplash.com/photo-1565514020179-026b92b84bb6?auto=format&fit=crop&w=800&q=80", desc: "Organize daily container movements with clarity." },
              { title: "Operations Managers", img: "https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=800&q=80", desc: "Monitor every move and operational milestone." },
              { title: "Billing Teams", img: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80", desc: "Simplify operational billing and invoicing." },
            ].map((card, i) => (
              <Reveal key={i} delay={i * 100}>
                <div className="group relative h-[400px] rounded-xl overflow-hidden cursor-pointer">
                  <div className="absolute inset-0 bg-slate-900/40 group-hover:bg-slate-900/70 transition-colors z-10" />
                  <img src={card.img} alt={card.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute inset-0 z-20 p-6 flex flex-col justify-end">
                    <h3 className="text-2xl font-light text-white mb-2">{card.title}</h3>
                    <p className="text-sm text-slate-200 leading-relaxed opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-4 group-hover:translate-y-0">
                      {card.desc}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-24 bg-[#0B1220] border-t border-slate-800">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Reveal>
            <h2 className="text-3xl md:text-5xl font-light text-white mb-6">Ready to Take Control of Your Drayage Operations?</h2>
            <p className="text-xl text-slate-400 mb-10 font-light">Bring your containers, dispatch, drivers, equipment, and billing together with NexDray.</p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button onClick={onDemo} className="px-8 py-4 text-base bg-[#00B5B5] text-[#06131B] hover:bg-[#20c7c7]">Schedule Your Demo</Button>
              <Button onClick={() => onNavigate("/contact")} variant="outline" className="px-8 py-4 text-base text-white border-white/20 hover:bg-white/5">Contact Our Team</Button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

// Generic Page Component for Sub-pages
function GenericPage({ title, subtitle, children, onDemo }) {
  return (
    <div className="bg-[#F8FAFC] min-h-screen pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-5 lg:px-8">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <Reveal>
            <h1 className="text-4xl font-bold tracking-[-.05em] text-[#0B1220] sm:text-5xl lg:text-6xl mb-6">{title}</h1>
            <p className="text-lg leading-8 text-slate-600 mb-8">{subtitle}</p>
            <div className="flex justify-center gap-4">
              <Button onClick={onDemo} variant="primary">Schedule a Demo</Button>
              <Button href="/contact" variant="outline">Contact Us</Button>
            </div>
          </Reveal>
        </div>
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 md:p-12">
          {children}
        </div>
      </div>
    </div>
  );
}

// 4. PRODUCT PAGES
function ProductPage({ title, subtitle, description, features, icon: Icon, onDemo }) {
  return (
    <div className="bg-[#F8FAFC] min-h-screen pb-24 pt-20 font-sans">
      <div className="bg-[#0B1220] pt-24 pb-32 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16">
          <Reveal className="flex-1">
            <div>
              <div className="w-16 h-16 rounded-2xl bg-[#00B5B5]/20 flex items-center justify-center mb-6"><Icon className="w-8 h-8 text-[#00B5B5]" /></div>
              <h1 className="text-4xl md:text-6xl font-light text-white mb-4">{title}</h1>
              <p className="text-xl text-[#00B5B5] font-medium mb-6">{subtitle}</p>
              <p className="text-lg text-slate-400 leading-relaxed mb-8">{description}</p>
              <Button onClick={onDemo} variant="primary">Request Demo</Button>
            </div>
          </Reveal>
          <Reveal className="flex-1 bg-slate-800/50 p-6 rounded-2xl border border-slate-700 w-full" delay={200}>
            <div className="text-sm font-bold text-white mb-6 flex items-center gap-2 border-b border-slate-700 pb-4"><Activity className="w-4 h-4 text-[#00B5B5]"/> Feature Breakdown</div>
            <ul className="space-y-4">
              {features.map((f, i) => (
                <li key={i} className="flex items-center gap-3 text-slate-300 text-sm bg-slate-800/80 p-4 rounded-xl border border-slate-700/50"><CheckCircle className="w-5 h-5 text-[#00B5B5]" /> {f}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </div>
  );
}

// 5. ABOUT US
function AboutPage({ onDemo }) {
  return (
    <GenericPage title="Making container drayage smarter." subtitle="NexDray brings the essential information behind container operations into one organized workspace." onDemo={onDemo}>
      <div className="max-w-4xl mx-auto space-y-12">
        <Reveal>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Our Mission</h2>
            <p className="text-lg text-slate-600 leading-relaxed">Make the day-to-day work of container drayage easier to organize, follow, and manage. We believe these operations should not depend on disconnected spreadsheets and scattered communication.</p>
          </div>
        </Reveal>
        <Reveal delay={100}>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Why NexDray Exists</h2>
            <p className="text-lg text-slate-600 leading-relaxed">We realized that generic trucking software wasn't solving the unique challenges of port drayage. So we built a platform designed around the real operational needs of container trucking companies.</p>
          </div>
        </Reveal>
        <Reveal delay={200}>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Our Approach</h2>
            <p className="text-lg text-slate-600 leading-relaxed">We don't build features because they look good on a marketing page; we build tools that help dispatchers work faster, help owners see their margins clearly, and help billing teams get paid quicker.</p>
          </div>
        </Reveal>
      </div>
    </GenericPage>
  );
}

// 6. PRICING
function PricingPage({ onDemo }) {
  const plans = [
    { name: "Starter", desc: "For smaller drayage operations.", items: ["Container management", "Core dispatch workflows", "Driver information", "Operational overview"] },
    { name: "Professional", desc: "For growing container fleets.", items: ["Everything in Starter", "Expanded dispatch workflows", "Equipment oversight", "Billing visibility", "Operational reporting"], featured: true },
    { name: "Enterprise", desc: "For complex or multi-terminal operations.", items: ["Configurable workflows", "Multi-terminal requirements", "Onboarding discussion", "Integration requirements"] }
  ];

  return (
    <GenericPage title="Plans shaped around your operation." subtitle="Talk with our team about the right NexDray configuration for your fleet, workflows and operational requirements." onDemo={onDemo}>
      <div className="grid gap-6 lg:grid-cols-3">
        {plans.map((plan, i) => (
          <Reveal key={plan.name} delay={i * 100}>
            <div className={`rounded-3xl border p-8 flex flex-col h-full ${plan.featured ? "border-[#00B5B5] bg-[#0B1220] text-white shadow-2xl relative" : "border-slate-200 bg-white"}`}>
              {plan.featured && <div className="absolute top-0 inset-x-0 h-1 bg-[#00B5B5] rounded-t-3xl" />}
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xl font-extrabold">{plan.name}</h2>
                {plan.featured && <span className="rounded-full bg-[#00B5B5]/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#35D3CF]">Popular</span>}
              </div>
              <p className={`text-sm mb-6 ${plan.featured ? "text-slate-400" : "text-slate-500"}`}>{plan.desc}</p>
              <div className="my-6 text-4xl font-black">Custom</div>
              <div className="space-y-4 mb-8 flex-1">
                {plan.items.map(item => (
                  <div key={item} className={`flex gap-3 text-sm ${plan.featured ? "text-slate-200" : "text-slate-600"}`}>
                    <Check size={18} className="shrink-0 text-[#00B5B5]" />
                    {item}
                  </div>
                ))}
              </div>
              <Button onClick={onDemo} variant={plan.featured ? "primary" : "outline"} className="w-full mt-auto">Discuss this plan</Button>
            </div>
          </Reveal>
        ))}
      </div>
    </GenericPage>
  );
}

// 7. RESOURCES
function ResourcesPage({ onDemo }) {
  return (
    <GenericPage title="Resources for better drayage operations." subtitle="Product information and practical perspectives for teams managing container transportation." onDemo={onDemo}>
      <div className="grid gap-8 md:grid-cols-2">
        <Reveal>
          <a href="/features" className="block group rounded-2xl border border-slate-200 bg-white p-8 hover:border-[#00B5B5] transition-colors h-full">
            <div className="mb-6 text-xs font-extrabold uppercase tracking-widest text-[#009A9A]">Product guide</div>
            <h2 className="text-2xl font-extrabold text-[#0B1220] mb-3">Explore the NexDray platform</h2>
            <p className="text-sm leading-7 text-slate-600 mb-6">Learn how the platform organizes container, dispatch, driver, equipment and billing workflows.</p>
            <span className="inline-flex items-center gap-2 text-sm font-bold text-[#008F91] group-hover:gap-3 transition-all">Explore features <ArrowRight size={16}/></span>
          </a>
        </Reveal>
        <Reveal delay={100}>
          <a href="/contact" className="block group rounded-2xl border border-slate-200 bg-white p-8 hover:border-[#00B5B5] transition-colors h-full">
            <div className="mb-6 text-xs font-extrabold uppercase tracking-widest text-[#009A9A]">Talk to our team</div>
            <h2 className="text-2xl font-extrabold text-[#0B1220] mb-3">See NexDray in action</h2>
            <p className="text-sm leading-7 text-slate-600 mb-6">Request a walkthrough based on the workflows and needs of your operation.</p>
            <span className="inline-flex items-center gap-2 text-sm font-bold text-[#008F91] group-hover:gap-3 transition-all">Contact NexDray <ArrowRight size={16}/></span>
          </a>
        </Reveal>
      </div>
    </GenericPage>
  );
}

// 8. CONTACT
function ContactPage({ onDemo }) {
  const [sent, setSent] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const subject = encodeURIComponent(`NexDray website enquiry — ${data.get("company")}`);
    const body = encodeURIComponent([...data.entries()].map(([k,v]) => `${k}: ${v}`).join("\n"));
    window.location.href = `mailto:support@nexdray.com?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <main className="bg-[#F7FAFC] px-5 py-20 lg:px-8 min-h-screen">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[.8fr_1.2fr]">
        <Reveal>
          <div>
            <div className="mb-4 text-xs font-extrabold uppercase tracking-[.2em] text-[#009A9A]">Contact</div>
            <h1 className="text-4xl font-bold tracking-[-.05em] text-[#0B1220] sm:text-5xl mb-6">Let's talk about your operation.</h1>
            <p className="text-lg leading-8 text-slate-600 mb-8">Tell us a little about your business and what you want to improve. Our team can arrange a NexDray walkthrough.</p>
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-3 font-bold text-[#0B1220]"><Mail className="text-[#009A9A]"/> support@nexdray.com</div>
              <p className="mt-2 text-sm text-slate-500">For product questions and demo enquiries.</p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <form onSubmit={submit} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
            <div className="mb-7">
              <h2 className="text-2xl font-extrabold text-[#0B1220]">Request a conversation</h2>
              <p className="mt-2 text-sm text-slate-500">Complete the form and your email app will open with the enquiry prepared.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[["name","Full name","text"],["email","Business email","email"],["company","Company name","text"],["phone","Phone number","tel"],["trucks","Number of trucks","text"],["volume","Containers per month","text"]].map(([name,label,type]) => (
                <label key={name} className="block">
                  <span className="mb-2 block text-xs font-bold text-slate-700">{label}{["name","email","company"].includes(name) ? " *" : ""}</span>
                  <input name={name} type={type} required={["name","email","company"].includes(name)} className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-[#00B5B5] focus:bg-white" />
                </label>
              ))}
            </div>
            <label className="mt-4 block">
              <span className="mb-2 block text-xs font-bold text-slate-700">What would you like to improve?</span>
              <textarea name="message" rows="4" className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm outline-none focus:border-[#00B5B5] focus:bg-white"/>
            </label>
            <button type="submit" className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#00B5B5] px-6 py-3 text-sm font-bold text-[#06131B] hover:bg-[#20c7c7]">
              Prepare enquiry <ArrowRight size={16}/>
            </button>
            {sent && <p className="mt-3 text-xs text-slate-500">Your email app should open. If it doesn't, email support@nexdray.com directly.</p>}
            <p className="mt-4 text-[11px] leading-5 text-slate-400">This form currently prepares an email; connect a secure backend or form service before using it as an automated lead capture form.</p>
          </form>
        </Reveal>
      </div>
    </main>
  );
}

// 9. FOOTER
function Footer({ onNavigate }) {
  return (
    <footer className="bg-[#080F1C] px-5 pb-8 pt-16 text-white lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 border-b border-white/10 pb-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">A drayage management platform for organizing container activity and the teams behind every move.</p>
          </div>
          <div>
            <h3 className="mb-5 text-sm font-extrabold">Platform</h3>
            <div className="space-y-3">
              {[["Container Management","/features/container-management"],["Dispatch","/features/dispatch"],["Drivers","/features/drivers"],["Equipment","/features/equipment"],["Billing","/features/billing"]].map(([title, href]) => (
                <button key={title} onClick={() => onNavigate(href)} className="block text-sm text-slate-400 hover:text-[#35D3CF] text-left">{title}</button>
              ))}
            </div>
          </div>
          <div>
            <h3 className="mb-5 text-sm font-extrabold">Company</h3>
            <div className="space-y-3">
              {[["About NexDray","/about"],["Pricing","/pricing"],["Resources","/resources"],["Contact","/contact"]].map(([label,href]) => (
                <button key={href} onClick={() => onNavigate(href)} className="block text-sm text-slate-400 hover:text-[#35D3CF] text-left">{label}</button>
              ))}
            </div>
          </div>
          <div>
            <h3 className="mb-5 text-sm font-extrabold">Get in touch</h3>
            <a href="mailto:support@nexdray.com" className="text-sm text-slate-400 hover:text-[#35D3CF]">support@nexdray.com</a>
            <div className="mt-5">
              <a href="/?login=true" className="text-sm font-bold text-white hover:text-[#35D3CF]">Customer login <ArrowUpRight className="inline" size={14}/></a>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3 pt-7 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} NexDray. All rights reserved.</span>
          <span>Built for container drayage operations.</span>
        </div>
      </div>
    </footer>
  );
}

// 10. DEMO MODAL
function DemoModal({ onClose }) {
  const [form, setForm] = useState({ name: "", email: "", company: "" });

  const submit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`NexDray demo request — ${form.company}`);
    const body = encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\nCompany: ${form.company}\n\nI would like to schedule a NexDray demo.`);
    window.location.href = `mailto:support@nexdray.com?subject=${subject}&body=${body}`;
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-[#07101D]/70 p-4 backdrop-blur-sm" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="relative w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl sm:p-9">
        <button onClick={onClose} className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100" aria-label="Close">
          <X size={19}/>
        </button>
        <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-teal-50 text-[#009A9A]">
          <Calendar className="w-6 h-6" />
        </div>
        <h2 className="text-2xl font-extrabold text-[#0B1220]">Book a NexDray demo</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">Tell us who you are and we'll help arrange a walkthrough.</p>

        <form onSubmit={submit} className="mt-7 space-y-4">
          {[["name","Full name","text"],["email","Business email","email"],["company","Company name","text"]].map(([key,label,type]) => (
            <input key={key} type={type} required placeholder={label} value={form[key]} onChange={e => setForm({...form,[key]:e.target.value})} className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-[#00B5B5] focus:bg-white"/>
          ))}
          <button className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#00B5B5] text-sm font-bold text-[#06131B] hover:bg-[#20c7c7]">
            Continue by email <ArrowRight size={16}/>
          </button>
        </form>
        <p className="mt-4 text-[11px] leading-5 text-slate-400">This opens your email app to send the request to NexDray.</p>
      </div>
    </div>
  );
}

// ==========================================
// MAIN ROUTER
// ==========================================

export default function MarketingSite() {
  const [path, setPath] = useState(window.location.pathname);
  const [demoOpen, setDemoOpen] = useState(false);

  useEffect(() => {
    const onPopState = () => { setPath(window.location.pathname); window.scrollTo(0, 0); };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const onClick = (event) => {
      const anchor = event.target.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("mailto:") || href.startsWith("http") || href.startsWith("#") || href.includes("?login=true")) return;

      if (href.startsWith("/")) {
        event.preventDefault();
        window.history.pushState({}, "", href);
        setPath(href);
        setDemoOpen(false);
        window.scrollTo(0, 0);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const onDemo = () => setDemoOpen(true);
  const onNavigate = (path) => { window.history.pushState({}, "", path); setPath(path); window.scrollTo(0, 0); };

  let page;
  if (path === "/") page = <HomePage onDemo={onDemo} onNavigate={onNavigate} />;
  else if (path === "/about") page = <AboutPage onDemo={onDemo} />;
  else if (path === "/pricing") page = <PricingPage onDemo={onDemo} />;
  else if (path === "/resources") page = <ResourcesPage onDemo={onDemo} />;
  else if (path === "/contact") page = <ContactPage onDemo={onDemo} />;
  else if (path === "/features") page = (
    <GenericPage title="The NexDray Platform" subtitle="A connected workspace for the essential workflows behind container drayage." onDemo={onDemo}>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { title: "Container Management", desc: "Track containers from port to termination.", icon: Container, path: "/features/container-management" },
          { title: "Dispatch Management", desc: "Assign loads and coordinate drivers.", icon: Calendar, path: "/features/dispatch" },
          { title: "Driver Management", desc: "Manage driver details and availability.", icon: Users, path: "/features/drivers" },
          { title: "Equipment Management", desc: "Track chassis, maintenance, and shop status.", icon: Wrench, path: "/features/equipment" },
          { title: "Billing & Invoicing", desc: "Generate invoices and track charges.", icon: FileText, path: "/features/billing" },
          { title: "Analytics", desc: "View operational performance metrics.", icon: BarChart3, path: "/features/analytics" }
        ].map(item => (
          <Reveal key={item.title}>
            <button onClick={() => onNavigate(item.path)} className="block text-left w-full rounded-2xl border border-slate-200 bg-white p-6 hover:border-[#00B5B5] hover:shadow-md transition-all h-full">
              <item.icon className="mb-6 text-[#009A9A]" size={28}/>
              <h2 className="font-extrabold text-[#0B1220] mb-2">{item.title}</h2>
              <p className="text-sm leading-6 text-slate-600 mb-4">{item.desc}</p>
              <span className="inline-flex items-center gap-2 text-sm font-bold text-[#008F91]">Learn more <ArrowRight size={15}/></span>
            </button>
          </Reveal>
        ))}
      </div>
    </GenericPage>
  );
  else if (path === "/features/container-management") page = <ProductPage title="Container Management" subtitle="Track Every Move." description="Manage container tracking, ETA monitoring, LFD visibility, yard status, delivery, and termination from a single dashboard." features={["ETA & LFD Alerts", "Yard Status Tracking", "Delivery Confirmation", "Termination Workflows"]} icon={Box} onDemo={onDemo} />;
  else if (path === "/features/dispatch") page = <ProductPage title="Dispatch Management" subtitle="Coordinate Daily Operations." description="Assign loads, manage deliveries, monitor driver assignments, and organize daily dispatch operations effortlessly." features={["Drag-and-Drop Assignments", "Driver Availability View", "Route Optimization Support", "Live Status Updates"]} icon={Calendar} onDemo={onDemo} />;
  else if (path === "/features/drivers") page = <ProductPage title="Driver Management" subtitle="Keep Your Fleet Moving." description="Organize driver information, assignments, operational coordination, and delivery status visibility." features={["Driver Profiles", "Owner-Operator Rates", "Delivery Progress", "App Integrations"]} icon={Users} onDemo={onDemo} />;
  else if (path === "/features/equipment") page = <ProductPage title="Equipment Management" subtitle="Total Fleet Oversight." description="Manage trucks, chassis, maintenance schedules, equipment availability, and shop status." features={["Chassis Tracking", "Maintenance Scheduling", "Shop Status Alerts", "Asset Utilization"]} icon={Wrench} onDemo={onDemo} />;
  else if (path === "/features/billing") page = <ProductPage title="Billing & Invoicing" subtitle="Get Paid Faster." description="Track operational charges, generate invoices, and manage billing information in one place." features={["Automated Invoice Generation", "POD Integration", "Custom Billing Terms", "Accounting Exports"]} icon={FileText} onDemo={onDemo} />;
  else if (path === "/features/analytics") page = <ProductPage title="Analytics & Reporting" subtitle="Data-Driven Decisions." description="Get visibility into daily operations, container movements, equipment utilization, and business performance." features={["Operational Dashboards", "Fleet Performance Metrics", "Revenue Tracking", "Custom Reports"]} icon={BarChart3} onDemo={onDemo} />;
  else page = (
    <GenericPage title="Page not found." subtitle="The page you're looking for may have moved. Explore the NexDray platform or return to the homepage." onDemo={onDemo}>
      <div className="text-center">
        <Button onClick={() => onNavigate("/")} variant="primary">Back to home</Button>
      </div>
    </GenericPage>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans antialiased text-[#0B1220]">
      <ScrollToTop path={path} />
      <Header onDemo={onDemo} path={path} onNavigate={onNavigate} />
      <main>{page}</main>
      <Footer onNavigate={onNavigate} />
      {demoOpen && <DemoModal onClose={() => setDemoOpen(false)} />}
    </div>
  );
}