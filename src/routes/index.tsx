import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  GraduationCap,
  MessageSquare,
  Building2,
  Scale,
  Target,
  Star,
  Bot,
  ShieldCheck,
  Compass,
  TrendingUp,
  Quote,
  Plus,
  Minus,
  Check,
} from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Edu_Connect — AI-Powered College Discovery & Senior Mentorship" },
      {
        name: "description",
        content:
          "Discover colleges, talk to verified seniors, get AI-powered recommendations, and predict your admission chances — all in one place.",
      },
      { property: "og:title", content: "Edu_Connect — Find your perfect college" },
      {
        property: "og:description",
        content:
          "AI-powered college discovery and senior mentorship platform for Class 10/12, JEE & NEET aspirants.",
      },
    ],
  }),
  component: Landing,
});

const navLinks: { to: string; label: string; badge?: boolean }[] = [
  { to: "/explore", label: "Colleges" },
  { to: "/compare", label: "Compare" },
  { to: "/seniors", label: "Seniors" },
  { to: "/ai", label: "AI Assistant", badge: true },
  { to: "/reviews", label: "Reviews" },
  { to: "/predictor", label: "Predictor" },
];

const features = [
  {
    icon: Building2,
    title: "Detailed College Reports",
    desc: "Placements, fees, campus culture, infrastructure & student life — all the data, in one place.",
  },
  {
    icon: MessageSquare,
    title: "Connect with Seniors",
    desc: "Verified mentors from IITs, NITs, AIIMS and top private colleges — real answers, not brochures.",
  },
  {
    icon: Bot,
    title: "AI College Assistant",
    desc: "Ask anything about cutoffs, branches, fees or scholarships — answers grounded in real data.",
  },
  {
    icon: Target,
    title: "Admission Predictor",
    desc: "Know your chances. Get a Dream / Target / Safe bucket built from JEE & NEET historical trends.",
  },
  {
    icon: Scale,
    title: "Compare Colleges",
    desc: "Side-by-side placements, fees, ranks and reviews — make the call you won't regret in October.",
  },
  {
    icon: TrendingUp,
    title: "Placement Insights",
    desc: "Real package data, recruiter lists and year-on-year trends from the people who actually got placed.",
  },
];

const steps = [
  { n: "01", t: "Tell us about you", d: "Class, exam scores, interests and goals — takes under 2 minutes." },
  { n: "02", t: "Get personalised matches", d: "AI ranks colleges by fit, chances and outcomes — not by ads." },
  { n: "03", t: "Talk to a senior, then decide", d: "Confirm the vibe with verified students before you commit." },
];

const testimonials = [
  {
    quote:
      "I was completely lost after my JEE result. The predictor showed me realistic options and a senior from IIIT Hyderabad helped me pick CS over an older IIT branch.",
    name: "Arjun M.",
    role: "B.Tech CSE, IIIT Hyderabad",
  },
  {
    quote:
      "Talking to a real student at AIIMS Delhi answered things no counsellor could. I felt confident about my rank list within a week.",
    name: "Priya R.",
    role: "MBBS, AIIMS Delhi",
  },
  {
    quote:
      "Compared 6 colleges side by side, saw the actual median packages, and stopped chasing brand names. Best decision I made.",
    name: "Rohan K.",
    role: "B.Tech ECE, NIT Trichy",
  },
];

const faqs = [
  {
    q: "Is Edu_Connect free to use?",
    a: "Yes. Exploring colleges, the AI assistant, comparison and predictor are free. Premium 1-on-1 senior calls have a small fee that goes to the mentor.",
  },
  {
    q: "Are the seniors really verified?",
    a: "Every mentor is verified via their college ID and email before they can take calls. You'll see their college, branch and year on every profile.",
  },
  {
    q: "How accurate is the admission predictor?",
    a: "We use 5+ years of public counselling data (JoSAA, MCC, state boards) combined with category, gender and home-state quotas to estimate your real chances.",
  },
  {
    q: "Who is Edu_Connect for?",
    a: "Class 10 and 12 students, JEE and NEET aspirants, and anyone seeking guidance on Indian undergraduate admissions.",
  },
];

function Landing() {
  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white selection:bg-[#4f46e5]/30 antialiased">
      <Nav />
      <Hero />
      <Stats />
      <Features />
      <HowItWorks />
      <Testimonials />
      <FAQ />
      <FinalCTA />
      <Footer />
    </div>
  );
}

/* ---------------- Nav ---------------- */

function Nav() {
  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-white/5 bg-[#0a0a1a]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="size-8 rounded-lg bg-[#4f46e5] grid place-items-center shadow-[0_0_20px_rgba(79,70,229,0.45)]">
            <GraduationCap className="size-4.5 text-white" />
          </div>
          <span className="text-base font-semibold tracking-tight font-display">
            edu<span className="text-[#a5b4fc]">_connect</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm text-slate-400">
          {navLinks.map((n) => (
            <Link
              key={n.to}
              to={n.to as any}
              className="hover:text-white transition-colors flex items-center gap-1.5"
            >
              {n.label}
              {n.badge && (
                <span className="text-[9px] font-bold bg-[#4f46e5]/15 text-[#a5b4fc] px-1.5 py-0.5 rounded uppercase tracking-wider">
                  AI
                </span>
              )}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/signup"
            className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition"
          >
            Log in
          </Link>
          <Link
            to="/signup"
            className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#4f46e5] hover:bg-[#4338ca] text-white shadow-[0_0_20px_rgba(79,70,229,0.35)] transition flex items-center gap-1.5"
          >
            Get Started <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}

/* ---------------- Hero ---------------- */

function Hero() {
  return (
    <section className="relative pt-40 pb-24 px-6 overflow-hidden">
      {/* ambient glow */}
      <div aria-hidden className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-[#4f46e5] opacity-20 blur-[140px] rounded-full" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage:
              "radial-gradient(ellipse at top, black 30%, transparent 70%)",
          }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto text-center"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/[0.03] text-[11px] font-medium text-slate-300 mb-8">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4f46e5] opacity-75" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#4f46e5]" />
          </span>
          <span className="uppercase tracking-wider">
            AI-powered admissions platform
          </span>
        </div>

        <h1 className="font-display text-5xl md:text-7xl font-semibold leading-[1.05] tracking-tight">
          Bridge the gap between
          <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-[#c7d2fe] to-[#818cf8]">
            aspiration and admission.
          </span>
        </h1>

        <p className="mt-7 text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Discover colleges, talk to verified seniors, and predict your chances —
          built for Class 10, 12, JEE and NEET aspirants who want decisions backed
          by data and real human insight.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/signup"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#4f46e5] hover:bg-[#4338ca] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_0_40px_rgba(79,70,229,0.35)] transition"
          >
            Start exploring — it's free <ArrowRight className="size-4" />
          </Link>
          <Link
            to="/seniors"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
          >
            <MessageSquare className="size-4" /> Talk to a senior
          </Link>
        </div>

        <div className="mt-10 flex items-center justify-center gap-6 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-[#a5b4fc]" /> Verified mentors
          </span>
          <span className="flex items-center gap-1.5">
            <Check className="size-3.5 text-[#a5b4fc]" /> No spam, ever
          </span>
          <span className="flex items-center gap-1.5">
            <Compass className="size-3.5 text-[#a5b4fc]" /> 5,000+ colleges
          </span>
        </div>
      </motion.div>
    </section>
  );
}

/* ---------------- Stats ---------------- */

function Stats() {
  const items = [
    { v: "5,000+", l: "Colleges listed" },
    { v: "50K+", l: "Active students" },
    { v: "20K+", l: "Verified seniors" },
    { v: "10K+", l: "Real reviews" },
  ];
  return (
    <section className="border-y border-white/5 bg-white/[0.015]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10 grid grid-cols-2 lg:grid-cols-4 gap-y-8">
        {items.map((s) => (
          <div key={s.l} className="text-center lg:border-r last:border-r-0 border-white/5">
            <div className="font-display text-3xl md:text-4xl font-semibold text-white">
              {s.v}
            </div>
            <div className="mt-1 text-xs uppercase tracking-widest text-slate-500">
              {s.l}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Features ---------------- */

function Features() {
  return (
    <section className="max-w-7xl mx-auto px-6 lg:px-8 py-28">
      <SectionHeading
        eyebrow="Everything you need"
        title="The complete admissions toolkit."
        sub="Stop juggling 12 browser tabs, college forums, coaching gossip and outdated PDFs. Edu_Connect brings it together — and adds the people."
      />

      <div className="mt-14 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {features.map((f) => (
          <motion.div
            key={f.title}
            whileHover={{ y: -3 }}
            transition={{ duration: 0.2 }}
            className="group relative p-7 rounded-2xl bg-[#0f0f24] border border-white/5 hover:border-[#4f46e5]/40 transition-colors"
          >
            <div className="size-11 rounded-xl bg-[#4f46e5]/10 border border-[#4f46e5]/20 grid place-items-center text-[#a5b4fc] mb-5">
              <f.icon className="size-5" />
            </div>
            <h3 className="font-display text-lg font-semibold text-white mb-2">
              {f.title}
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#a5b4fc] opacity-60 group-hover:opacity-100 transition">
              Learn more <ArrowRight className="size-3.5" />
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- How It Works ---------------- */

function HowItWorks() {
  return (
    <section className="relative border-t border-white/5 py-28 px-6">
      <div className="max-w-7xl mx-auto">
        <SectionHeading
          eyebrow="How it works"
          title="From confused to confident in three steps."
          sub="No fluff. No hour-long counselling sessions. A clean, guided flow that gets you to a decision."
        />
        <div className="mt-14 grid md:grid-cols-3 gap-5">
          {steps.map((s, i) => (
            <div
              key={s.n}
              className="relative p-7 rounded-2xl bg-[#0f0f24] border border-white/5"
            >
              <div className="font-display text-5xl font-semibold text-[#1e1e5a]">
                {s.n}
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-white">
                {s.t}
              </h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">{s.d}</p>
              {i < steps.length - 1 && (
                <div className="hidden md:block absolute top-12 -right-3 size-6 rounded-full bg-[#0a0a1a] border border-white/10 grid place-items-center">
                  <ArrowRight className="size-3 text-slate-500" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Testimonials ---------------- */

function Testimonials() {
  return (
    <section className="border-t border-white/5 py-28 px-6">
      <div className="max-w-7xl mx-auto">
        <SectionHeading
          eyebrow="Real stories"
          title="Students who picked with clarity."
        />
        <div className="mt-14 grid md:grid-cols-3 gap-5">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className="p-7 rounded-2xl bg-[#0f0f24] border border-white/5 flex flex-col"
            >
              <Quote className="size-5 text-[#4f46e5] mb-4" />
              <p className="text-sm text-slate-300 leading-relaxed flex-1">
                "{t.quote}"
              </p>
              <div className="mt-6 pt-5 border-t border-white/5">
                <div className="text-sm font-semibold text-white">{t.name}</div>
                <div className="text-xs text-slate-500">{t.role}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- FAQ ---------------- */

function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="border-t border-white/5 py-28 px-6">
      <div className="max-w-3xl mx-auto">
        <SectionHeading
          eyebrow="FAQ"
          title="Questions, answered."
          align="center"
        />
        <div className="mt-12 divide-y divide-white/5 border-y border-white/5">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <button
                key={f.q}
                onClick={() => setOpen(isOpen ? null : i)}
                className="w-full text-left py-5 flex items-start gap-4 group"
              >
                <div className="flex-1">
                  <div className="font-display text-base font-medium text-white">
                    {f.q}
                  </div>
                  {isOpen && (
                    <p className="mt-3 text-sm text-slate-400 leading-relaxed">
                      {f.a}
                    </p>
                  )}
                </div>
                <div className="mt-0.5 size-7 rounded-full border border-white/10 grid place-items-center text-slate-400 group-hover:text-white shrink-0">
                  {isOpen ? <Minus className="size-3.5" /> : <Plus className="size-3.5" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Final CTA ---------------- */

function FinalCTA() {
  return (
    <section className="px-6 py-28">
      <div className="relative max-w-5xl mx-auto rounded-3xl border border-white/10 bg-[#0f0f24] overflow-hidden p-12 md:p-16 text-center">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 opacity-60"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(79,70,229,0.25), transparent 60%)",
          }}
        />
        <Sparkles className="size-6 text-[#a5b4fc] mx-auto" />
        <h2 className="mt-5 font-display text-4xl md:text-5xl font-semibold tracking-tight leading-tight">
          Your future deserves better<br />than a Google search.
        </h2>
        <p className="mt-5 text-slate-400 max-w-xl mx-auto">
          Join 50,000+ students using Edu_Connect to make the most important
          decision of their life — with data and real seniors behind them.
        </p>
        <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/signup"
            className="px-7 py-3.5 rounded-xl bg-[#4f46e5] hover:bg-[#4338ca] text-white font-semibold text-sm shadow-[0_0_40px_rgba(79,70,229,0.45)] flex items-center gap-2 transition"
          >
            Create your free account <ArrowRight className="size-4" />
          </Link>
          <Link
            to="/explore"
            className="px-7 py-3.5 rounded-xl border border-white/10 hover:bg-white/[0.04] text-white font-semibold text-sm transition"
          >
            Browse colleges first
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Footer ---------------- */

function Footer() {
  return (
    <footer className="border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 grid md:grid-cols-4 gap-10">
        <div className="md:col-span-2">
          <Link to="/" className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-[#4f46e5] grid place-items-center">
              <GraduationCap className="size-4 text-white" />
            </div>
            <span className="font-display font-semibold">
              edu<span className="text-[#a5b4fc]">_connect</span>
            </span>
          </Link>
          <p className="mt-4 text-sm text-slate-500 max-w-sm leading-relaxed">
            Your future. Our guidance. One connection. Built in India for the
            next generation of college aspirants.
          </p>
        </div>
        <FooterCol
          title="Product"
          links={[
            { to: "/explore", label: "Colleges" },
            { to: "/compare", label: "Compare" },
            { to: "/predictor", label: "Predictor" },
            { to: "/ai", label: "AI Assistant" },
          ]}
        />
        <FooterCol
          title="Company"
          links={[
            { to: "/seniors", label: "Mentors" },
            { to: "/reviews", label: "Reviews" },
            { to: "/signup", label: "Get started" },
          ]}
        />
      </div>
      <div className="border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>© 2026 Edu_Connect. All rights reserved.</span>
          <div className="flex gap-6">
            <a className="hover:text-white transition" href="#">Privacy</a>
            <a className="hover:text-white transition" href="#">Terms</a>
            <a className="hover:text-white transition" href="#">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { to: string; label: string }[];
}) {
  return (
    <div>
      <div className="text-xs uppercase tracking-widest text-slate-500 font-semibold">
        {title}
      </div>
      <ul className="mt-4 space-y-2.5 text-sm">
        {links.map((l) => (
          <li key={l.label}>
            <Link
              to={l.to as any}
              className="text-slate-400 hover:text-white transition"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------------- Shared ---------------- */

function SectionHeading({
  eyebrow,
  title,
  sub,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  sub?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={align === "center" ? "text-center max-w-2xl mx-auto" : "max-w-2xl"}>
      <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-widest text-[#a5b4fc] font-semibold">
        <Star className="size-3" /> {eyebrow}
      </div>
      <h2 className="mt-4 font-display text-3xl md:text-5xl font-semibold tracking-tight leading-[1.1]">
        {title}
      </h2>
      {sub && (
        <p className="mt-5 text-base md:text-lg text-slate-400 leading-relaxed">
          {sub}
        </p>
      )}
    </div>
  );
}
