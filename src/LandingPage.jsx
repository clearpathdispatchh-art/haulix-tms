// src/LandingPage.jsx
import React, { useState, useEffect, useRef } from "react";
import {
  Truck, Package, FileText, Users, TrendingUp, MapPin, CheckCircle,
  ArrowRight, Menu, X, Mail, Phone, Clock, Shield, Zap, BarChart3,
  Globe, Layers, Anchor, Ship, Calendar, DollarSign, Send, Loader2,
  AlertCircle, Container, Route, ChevronRight, Star, PlayCircle
} from "lucide-react";

// ---------- Animation helper ----------
const useInView = (options = {}) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setInView(true),
      { threshold: 0.12, ...options }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, inView];
};

const Reveal = ({ children, delay = 0, className = "" }) => {
  const [ref, inView] = useInView();
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(28px)",
        transition: `opacity 700ms ease ${delay}ms, transform 700ms ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
};

// ---------- Data ----------
const FEATURES = [
  {
    icon: Package,
    title: "Live Container Board",
    desc: "See every container's real-time status on one board — grounded, in-yard, dropped, terminated, or ready for billing.",
    accent: "from-purple-500 to-indigo-500",
  },
  {
    icon: Calendar,
    title: "Daily Dispatch Boards",
    desc: "Plan today and tomorrow with time-slot boards, drag-instant assignments, and instant driver dispatch.",
    accent: "from-blue-500 to-cyan-500",
  },
  {
    icon: FileText,
    title: "Invoicing Built-In",
    desc: "Auto-generated sequential invoice numbers, NET 30 terms, GST/HST handling, and one-click PDF + email.",
    accent: "from-emerald-500 to-teal-500",
  },
  {
    icon: Truck,
    title: "Driver & Fleet Ops",
    desc: "Owner operator rate matrices, company driver payroll, fuel efficiency, and live trip-status tracking.",
    accent: "from-orange-500 to-amber-500",
  },
  {
    icon: MapPin,
    title: "Smart Address Book",
    desc: "Customers, terminals, chassis, trucks, and locations — all with auto-fill pricing and duplicate-blocking.",
    accent: "from-pink-500 to-rose-500",
  },
  {
    icon: BarChart3,
    title: "Profit Analytics",
    desc: "Track revenue vs. cost per load, per customer, per truck, per driver, and per lane — with margin insights.",
    accent: "from-violet-500 to-purple-500",
  },
  {
    icon: Anchor,
    title: "Terminal Library",
    desc: "Pre-loaded carrier portals for CN, CP, Maersk, Hapag-Lloyd, MSC, COSCO, ONE, OOCL, ZIM, and more.",
    accent: "from-sky-500 to-blue-500",
  },
  {
    icon: Shield,
    title: "Role-Based Access",
    desc: "Owners, admins, dispatchers, accounting, and customer service — each with the exact permissions they need.",
    accent: "from-slate-500 to-slate-600",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Import your data",
    desc: "Upload your customers, locations, drivers, and loads from any Excel or CSV file. Our auto-mapper figures out the columns for you.",
  },
  {
    n: "02",
    title: "Plan & dispatch",
    desc: "Create loads with live distance calculation, apply pre-pull templates, assign drivers, and copy dispatch to WhatsApp in one click.",
  },
  {
    n: "03",
    title: "Track the container",
    desc: "Follow every stage — grounded, in-yard, dropped, ready for pickup, terminated — with an instant live board for the whole team.",
  },
  {
    n: "04",
    title: "Invoice & get paid",
    desc: "Approve charges, generate a numbered invoice, export to QuickBooks, and email the customer — all from inside NexDray.",
  },
];

const STATS = [
  { value: "500+", label: "Containers/mo handled by top users" },
  { value: "12", label: "Carrier portals pre-loaded" },
  { value: "100%", label: "Cloud-based — zero installs" },
  { value: "24/7", label: "Real-time sync across devices" },
];

const TESTIMONIALS = [
  {
    quote: "We cut dispatch time by 60%. The Today & Tomorrow boards are the first thing every dispatcher opens in the morning.",
    name: "Operations Manager",
    role: "Mid-size Drayage Company, Ontario",
  },
  {
    quote: "Invoice numbers, tax handling, and NET 30 terms are just built in. Our accounting team saves hours every single week.",
    name: "Accounting Lead",
    role: "Drayage Operator, Vancouver",
  },
  {
    quote: "Owner operator rate matrices alone paid for the subscription. No more arguing about which rate applied.",
    name: "Company Owner",
    role: "Family-run Drayage, Alberta",
  },
];

// ---------- Sub-components ----------
const Logo = ({ light = false, size = "md" }) => {
  const sizes = { sm: "w-8 h-8", md: "w-10 h-10", lg: "w-12 h-12" };
  return (
    <div className="flex items-center gap-2.5">
      <img
        src="/nexdray-logo.png"
        alt="NexDray"
        className={`${sizes[size]} object-contain ${!light ? "drop-shadow-[0_0_15px_rgba(124,58,237,0.5)]" : ""}`}
        onError={(e) => {
          // Fallback if logo not present
          e.target.style.display = "none";
          e.target.nextSibling.style.display = "flex";
        }}
      />
      <div
        className="hidden w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-500 items-center justify-center text-white shadow-[0_0_20px_rgba(124,58,237,0.4)]"
        style={{ display: "none" }}
      >
        <Truck className="w-5 h-5" strokeWidth={2.5} />
      </div>
      <span className={`font-black tracking-[0.18em] ${light ? "text-slate-900" : "text-white"}`}>
        NEXDRAY
      </span>
    </div>
  );
};

const Navbar = ({ onDemoRequest }) => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#050814]/90 backdrop-blur-xl border-b border-slate-800/60 shadow-lg"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Logo />

        <nav className="hidden md:flex items-center gap-8">
          {["features", "how-it-works", "testimonials", "pricing"].map((id) => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className="text-sm font-semibold text-slate-400 hover:text-white transition-colors capitalize"
            >
              {id.replace("-", " ")}
            </button>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <a
            href="/login"
            className="px-4 py-2 text-sm font-bold text-slate-300 hover:text-white transition-colors"
          >
            Sign In
          </a>
          <button
            onClick={onDemoRequest}
            className="px-5 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-purple-600 rounded-xl shadow-[0_0_20px_rgba(124,58,237,0.35)] hover:shadow-[0_0_30px_rgba(124,58,237,0.55)] transition-all active:scale-95"
          >
            Request Demo
          </button>
        </div>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden p-2 text-slate-300 hover:text-white"
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-[#0a0f1e]/95 backdrop-blur-xl border-t border-slate-800/60 px-4 py-6 space-y-1">
          {["features", "how-it-works", "testimonials", "pricing"].map((id) => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className="block w-full text-left px-3 py-3 rounded-lg text-slate-300 hover:bg-slate-800/60 hover:text-white font-semibold capitalize"
            >
              {id.replace("-", " ")}
            </button>
          ))}
          <div className="pt-4 flex flex-col gap-2">
            <a
              href="/login"
              className="text-center px-4 py-3 rounded-xl font-bold text-slate-200 border border-slate-700 hover:bg-slate-800"
            >
              Sign In
            </a>
            <button
              onClick={() => {
                setMenuOpen(false);
                onDemoRequest();
              }}
              className="w-full px-4 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-violet-600 to-purple-600"
            >
              Request Demo
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

const Hero = ({ onDemoRequest }) => (
  <section className="relative pt-32 pb-24 sm:pt-40 sm:pb-32 overflow-hidden bg-[#050814]">
    {/* Ambient glows */}
    <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600/15 blur-[140px] rounded-full pointer-events-none" />
    <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-blue-600/15 blur-[140px] rounded-full pointer-events-none" />
    <div className="absolute top-[40%] left-[45%] w-[300px] h-[300px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />

    {/* Grid overlay */}
    <div
      className="absolute inset-0 opacity-[0.03] pointer-events-none"
      style={{
        backgroundImage:
          "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
        backgroundSize: "56px 56px",
      }}
    />

    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
      <Reveal>
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-black uppercase tracking-widest mb-8">
          <Zap className="w-3.5 h-3.5" />
          Built for Serious Drayage Operations
        </span>
      </Reveal>

      <Reveal delay={100}>
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white leading-[1.05] mb-6">
          Move Freight.
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-purple-400 to-indigo-400">
            Master Operations.
          </span>
        </h1>
      </Reveal>

      <Reveal delay={200}>
        <p className="max-w-2xl mx-auto text-lg sm:text-xl text-slate-400 font-medium leading-relaxed mb-10">
          NexDray is the complete drayage operating system — dispatch, tracking,
          billing, payroll, and analytics. One platform. Zero spreadsheets.
        </p>
      </Reveal>

      <Reveal delay={300}>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <button
            onClick={onDemoRequest}
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-2xl font-bold text-base shadow-[0_0_30px_rgba(124,58,237,0.4)] hover:shadow-[0_0_45px_rgba(124,58,237,0.6)] transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            Request a Demo
            <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href="/login"
            className="w-full sm:w-auto px-8 py-4 bg-transparent border-2 border-slate-700 text-white rounded-2xl font-bold text-base hover:border-slate-500 hover:bg-slate-800/40 transition-all flex items-center justify-center gap-2"
          >
            <PlayCircle className="w-5 h-5" />
            Sign In to Workspace
          </a>
        </div>
      </Reveal>

      {/* Stats bar */}
      <Reveal delay={450}>
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 pt-10 border-t border-slate-800/60">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl sm:text-3xl font-black text-white mb-1">
                {stat.value}
              </div>
              <div className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-widest leading-tight">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </Reveal>
    </div>
  </section>
);

const Features = () => (
  <section id="features" className="relative py-24 bg-[#0a0f1e] overflow-hidden">
    <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <Reveal>
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <span className="text-xs font-black uppercase tracking-widest text-purple-400">
            Everything You Need
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-4">
            Built for how drayage actually works
          </h2>
          <p className="text-lg text-slate-400 font-medium">
            Every screen, every field, every workflow was designed with real
            dispatchers and real accountants in mind.
          </p>
        </div>
      </Reveal>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
        {FEATURES.map((f, i) => (
          <Reveal key={f.title} delay={i * 60}>
            <div className="group h-full p-6 rounded-2xl bg-gradient-to-b from-slate-800/40 to-slate-900/40 border border-slate-800 hover:border-purple-500/40 hover:from-slate-800/70 transition-all duration-300">
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.accent} flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform`}
              >
                <f.icon className="w-6 h-6 text-white" strokeWidth={2.2} />
              </div>
              <h3 className="text-base font-black text-white mb-2">
                {f.title}
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

const HowItWorks = () => (
  <section id="how-it-works" className="relative py-24 bg-[#050814]">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <Reveal>
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <span className="text-xs font-black uppercase tracking-widest text-blue-400">
            Simple Workflow
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-4">
            From import to invoice in 4 steps
          </h2>
          <p className="text-lg text-slate-400 font-medium">
            No learning curve. No complicated setup. Get live in hours, not weeks.
          </p>
        </div>
      </Reveal>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
        {/* Connecting line (desktop) */}
        <div className="hidden lg:block absolute top-16 left-[12%] right-[12%] h-0.5 bg-gradient-to-r from-purple-500/30 via-purple-500/60 to-purple-500/30" />

        {STEPS.map((s, i) => (
          <Reveal key={s.n} delay={i * 100}>
            <div className="relative bg-gradient-to-b from-slate-800/60 to-slate-900/60 p-6 rounded-2xl border border-slate-800 hover:border-purple-500/40 transition-all h-full">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center mb-4 text-white font-black text-sm shadow-[0_0_20px_rgba(124,58,237,0.4)]">
                {s.n}
              </div>
              <h3 className="text-base font-black text-white mb-2">{s.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{s.desc}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

const Testimonials = () => (
  <section id="testimonials" className="relative py-24 bg-[#0a0f1e]">
    <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <Reveal>
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <span className="text-xs font-black uppercase tracking-widest text-emerald-400">
            Trusted by Operators
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
            Real results from real drayage teams
          </h2>
        </div>
      </Reveal>

      <div className="grid md:grid-cols-3 gap-6">
        {TESTIMONIALS.map((t, i) => (
          <Reveal key={i} delay={i * 100}>
            <div className="h-full bg-gradient-to-b from-slate-800/50 to-slate-900/50 p-7 rounded-2xl border border-slate-800 hover:border-emerald-500/30 transition-all">
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, j) => (
                  <Star
                    key={j}
                    className="w-4 h-4 fill-amber-400 text-amber-400"
                  />
                ))}
              </div>
              <p className="text-slate-300 font-medium leading-relaxed mb-6">
                "{t.quote}"
              </p>
              <div className="pt-4 border-t border-slate-800">
                <div className="font-black text-white text-sm">{t.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">{t.role}</div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

const Pricing = ({ onDemoRequest }) => (
  <section id="pricing" className="relative py-24 bg-[#050814]">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <Reveal>
        <div className="text-center mb-12">
          <span className="text-xs font-black uppercase tracking-widest text-purple-400">
            Enterprise Access
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-4">
            Built for high-volume operators
          </h2>
          <p className="text-lg text-slate-400 font-medium max-w-2xl mx-auto">
            NexDray is reserved for companies processing 500+ containers per
            month. Every account is onboarded by our team.
          </p>
        </div>
      </Reveal>

      <Reveal delay={150}>
        <div className="relative bg-gradient-to-br from-violet-600/10 via-purple-600/5 to-slate-900/50 border border-purple-500/30 rounded-[28px] p-8 sm:p-12 overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/20 blur-[100px] rounded-full pointer-events-none" />

          <div className="relative grid md:grid-cols-2 gap-8 items-center">
            <div>
              <div className="text-4xl font-black text-white mb-2">
                Custom Pricing
              </div>
              <p className="text-slate-400 font-medium mb-6">
                Tailored to your fleet size, container volume, and team.
              </p>
              <ul className="space-y-3">
                {[
                  "Unlimited users and locations",
                  "Dedicated onboarding & data migration",
                  "Priority support from our team",
                  "Custom invoice & POD templates",
                  "Direct line to product roadmap",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm text-slate-300"
                  >
                    <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <span className="font-medium">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-800 rounded-2xl p-6">
              <div className="text-xs font-black text-purple-400 uppercase tracking-widest mb-2">
                Eligibility
              </div>
              <div className="text-2xl font-black text-white mb-1">
                500+ Containers
              </div>
              <div className="text-sm text-slate-500 font-medium mb-6">
                per month minimum
              </div>
              <button
                onClick={onDemoRequest}
                className="w-full py-3.5 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl font-bold text-sm hover:shadow-[0_0_30px_rgba(124,58,237,0.5)] transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                Request Account
                <ArrowRight className="w-4 h-4" />
              </button>
              <p className="text-center text-xs text-slate-500 mt-3">
                We respond within 1 business day.
              </p>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  </section>
);

const Footer = () => (
  <footer className="bg-[#030510] border-t border-slate-800/60">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid md:grid-cols-4 gap-10 mb-10">
        <div className="md:col-span-2">
          <Logo />
          <p className="text-sm text-slate-500 mt-4 max-w-sm leading-relaxed">
            The complete operating system for drayage teams who take
            operations seriously. Dispatch, track, invoice, and grow — all in
            one platform.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-black text-white uppercase tracking-widest mb-4">
            Product
          </h4>
          <ul className="space-y-2.5">
            {["Features", "How It Works", "Pricing", "Contact"].map((item) => (
              <li key={item}>
                <a
                  href="#"
                  className="text-sm text-slate-500 hover:text-white transition-colors font-medium"
                >
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-black text-white uppercase tracking-widest mb-4">
            Contact
          </h4>
          <ul className="space-y-2.5">
            <li>
              <a
                href="mailto:support@nexdray.com"
                className="text-sm text-slate-500 hover:text-white transition-colors font-medium flex items-center gap-2"
              >
                <Mail className="w-4 h-4" />
                support@nexdray.com
              </a>
            </li>
            <li>
              <a
                href="/login"
                className="text-sm text-slate-500 hover:text-white transition-colors font-medium"
              >
                Sign In
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="pt-8 border-t border-slate-800/60 flex flex-col sm:flex-row justify-between items-center gap-3">
        <p className="text-xs text-slate-600 font-medium">
          © {new Date().getFullYear()} NexDray Logistics Inc. All rights reserved.
        </p>
        <div className="flex gap-6">
          <a href="#" className="text-xs text-slate-600 hover:text-slate-400 font-medium">
            Privacy
          </a>
          <a href="#" className="text-xs text-slate-600 hover:text-slate-400 font-medium">
            Terms
          </a>
        </div>
      </div>
    </div>
  </footer>
);

// ---------- Demo Request Modal ----------
const DemoModal = ({ open, onClose }) => {
  const [form, setForm] = useState({
    companyName: "",
    contactName: "",
    workEmail: "",
    phone: "",
    monthlyContainers: "500+",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    const subject = `Demo Request - ${form.companyName}`;
    const body =
      `Company: ${form.companyName}%0D%0A` +
      `Contact: ${form.contactName}%0D%0A` +
      `Email: ${form.workEmail}%0D%0A` +
      `Phone: ${form.phone}%0D%0A` +
      `Monthly Containers: ${form.monthlyContainers}%0D%0A%0D%0A` +
      `Message:%0D%0A${form.message}`;
    window.location.href = `mailto:support@nexdray.com?subject=${encodeURIComponent(
      subject
    )}&body=${body}`;
    setTimeout(() => {
      setSubmitting(false);
      onClose();
      setForm({
        companyName: "",
        contactName: "",
        workEmail: "",
        phone: "",
        monthlyContainers: "500+",
        message: "",
      });
    }, 800);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#050814]/85 backdrop-blur-sm animate-in">
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-label="Close"
      />
      <div className="relative bg-[#0D1117] border border-slate-800 rounded-2xl w-full max-w-lg shadow-[0_0_60px_rgba(0,0,0,0.6)] overflow-hidden max-h-[92vh] flex flex-col">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/40">
          <div>
            <h3 className="text-xl font-bold text-white">Request Demo</h3>
            <p className="text-sm text-slate-400 mt-1">
              We'll reach out within 1 business day.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          <div className="bg-purple-900/20 border border-purple-500/30 rounded-xl p-4 flex gap-3 items-start">
            <AlertCircle className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-purple-300 mb-1">
                Eligibility
              </h4>
              <p className="text-xs text-purple-200/80 leading-relaxed">
                We onboard companies processing{" "}
                <strong>500+ containers per month</strong>. If you meet this
                threshold, we'd love to talk.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">
                Company Name *
              </label>
              <input
                required
                type="text"
                value={form.companyName}
                onChange={(e) =>
                  setForm({ ...form, companyName: e.target.value })
                }
                className="w-full px-4 py-3 bg-[#050814] border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-600 focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 outline-none"
                placeholder="Your Company"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">
                  Contact Name *
                </label>
                <input
                  required
                  type="text"
                  value={form.contactName}
                  onChange={(e) =>
                    setForm({ ...form, contactName: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-[#050814] border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-600 focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 outline-none"
                  placeholder="Jane Doe"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">
                  Phone
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-4 py-3 bg-[#050814] border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-600 focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 outline-none"
                  placeholder="(555) 123-4567"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">
                Work Email *
              </label>
              <input
                required
                type="email"
                value={form.workEmail}
                onChange={(e) =>
                  setForm({ ...form, workEmail: e.target.value })
                }
                className="w-full px-4 py-3 bg-[#050814] border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-600 focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 outline-none"
                placeholder="you@company.com"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">
                Monthly Containers *
              </label>
              <select
                value={form.monthlyContainers}
                onChange={(e) =>
                  setForm({ ...form, monthlyContainers: e.target.value })
                }
                className="w-full px-4 py-3 bg-[#050814] border border-slate-800 rounded-xl text-sm text-white focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 outline-none"
              >
                <option value="500+">500+ (Eligible)</option>
                <option value="1000+">1000+</option>
                <option value="5000+">5000+</option>
                <option value="Less than 500">Less than 500</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">
                Message (Optional)
              </label>
              <textarea
                rows="3"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full px-4 py-3 bg-[#050814] border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-600 focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 outline-none resize-none"
                placeholder="Tell us about your operations..."
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white rounded-xl font-bold text-sm transition-all shadow-[0_0_20px_rgba(124,58,237,0.3)] hover:shadow-[0_0_30px_rgba(124,58,237,0.5)] disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Submit Request
                </>
              )}
            </button>
          </form>

          <p className="text-center text-xs text-slate-500 pt-2">
            Or email us directly at{" "}
            <a
              href="mailto:support@nexdray.com"
              className="text-purple-400 hover:text-purple-300 font-bold"
            >
              support@nexdray.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

// ---------- Main Component ----------
export default function LandingPage() {
  const [demoOpen, setDemoOpen] = useState(false);

  // SEO meta tags
  useEffect(() => {
    document.title = "NexDray — The Complete Drayage Operating System";
    const setMeta = (name, content, prop = false) => {
      let el = document.querySelector(
        prop ? `meta[property="${name}"]` : `meta[name="${name}"]`
      );
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(prop ? "property" : "name", name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };
    setMeta(
      "description",
      "NexDray is the complete drayage operating system — dispatch, tracking, billing, payroll, and analytics. One platform. Zero spreadsheets."
    );
    setMeta("og:title", "NexDray — Move Freight. Master Operations.", true);
    setMeta(
      "og:description",
      "The complete drayage operating system. Built for teams moving 500+ containers per month.",
      true
    );
    setMeta("og:type", "website", true);
    setMeta("og:url", "https://nexdray.com", true);
  }, []);

  return (
    <div className="bg-[#050814] min-h-screen antialiased">
      <Navbar onDemoRequest={() => setDemoOpen(true)} />
      <main>
        <Hero onDemoRequest={() => setDemoOpen(true)} />
        <Features />
        <HowItWorks />
        <Testimonials />
        <Pricing onDemoRequest={() => setDemoOpen(true)} />

        {/* Final CTA */}
        <section className="relative py-24 bg-gradient-to-b from-[#0a0f1e] to-[#050814] overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-[600px] h-[600px] bg-purple-600/10 blur-[140px] rounded-full" />
          </div>
          <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Reveal>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-4">
                Ready to master your operations?
              </h2>
              <p className="text-lg text-slate-400 font-medium mb-8 max-w-xl mx-auto">
                Join the drayage teams who've traded spreadsheets for a single
                source of truth.
              </p>
              <button
                onClick={() => setDemoOpen(true)}
                className="px-10 py-4 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-2xl font-bold text-base shadow-[0_0_30px_rgba(124,58,237,0.4)] hover:shadow-[0_0_45px_rgba(124,58,237,0.6)] transition-all active:scale-95 inline-flex items-center gap-2"
              >
                Request a Demo
                <ArrowRight className="w-5 h-5" />
              </button>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />

      <DemoModal open={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  );
}