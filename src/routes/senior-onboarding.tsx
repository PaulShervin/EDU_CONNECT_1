import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowLeft,
  GraduationCap,
  Check,
  Sparkles,
  BookOpen,
  Clock,
  PartyPopper,
  MapPin,
  Building2,
  Loader2,
  MessageSquare,
  Star,
  BadgeCheck,
} from "lucide-react";
import { RobotMascot } from "@/components/Mascots";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export const Route = createFileRoute("/senior-onboarding")({
  head: () => ({
    meta: [
      { title: "Senior Onboarding — Edu_Connect" },
      { name: "description", content: "Set up your senior mentor profile to help juniors." },
    ],
  }),
  component: SeniorOnboarding,
});

const steps = [
  { key: "College", label: "Your College", icon: Building2 },
  { key: "Expertise", label: "Expertise", icon: BookOpen },
  { key: "Availability", label: "Availability", icon: Clock },
  { key: "Complete", label: "Complete", icon: PartyPopper },
];

const topicOptions = [
  "Placements", "Academics", "Hostel Life", "Day Scholar Life",
  "Internships", "Coding", "Campus Life", "Hackathons", "Clubs & Societies",
  "Study Tips", "Projects", "Resume Review", "Higher Studies",
  "Exam Prep", "Mental Health", "Time Management",
];

function SeniorOnboarding() {
  const navigate = useNavigate();
  const { saveSeniorOnboarding } = useAuth();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const total = steps.length;

  const [data, setData] = useState({
    college: "",
    branch: "",
    year: "2nd Year",
    city: "",
    bio: "",
    topics: [] as string[],
    availableHours: "9 AM – 11 PM",
    responseTime: "< 30 mins",
    maxQueriesPerWeek: "10",
    hostel: "Hosteller",
  });

  const handleChange = (fields: Partial<typeof data>) => {
    setData((prev) => ({ ...prev, ...fields }));
  };

  const next = async () => {
    if (step === 1) {
      if (!data.college.trim()) { toast.error("Please enter your college name"); return; }
      if (!data.branch.trim()) { toast.error("Please enter your branch"); return; }
      if (!data.city.trim()) { toast.error("Please enter your city"); return; }
    }
    if (step === 2 && data.topics.length === 0) {
      toast.error("Please select at least one topic you can help with");
      return;
    }

    if (step < total) {
      setStep(step + 1);
    } else {
      setSaving(true);
      try {
        await saveSeniorOnboarding(data);
        toast.success("Senior profile created successfully!");
        navigate({ to: "/senior-dashboard" });
      } catch (error: any) {
        toast.error("Failed to save profile: " + error.message);
      } finally {
        setSaving(false);
      }
    }
  };

  const back = () => step > 1 && setStep(step - 1);

  return (
    <div className="min-h-screen grid lg:grid-cols-[1fr_1.2fr] bg-gradient-to-br from-emerald-50/50 via-background to-background dark:from-emerald-950/20">
      {/* Left panel */}
      <div className="relative hidden lg:flex flex-col p-10 overflow-hidden">
        <Link to="/" className="flex items-center gap-2">
          <div className="size-10 rounded-xl gradient-brand grid place-items-center shadow-glow">
            <GraduationCap className="size-5 text-white" />
          </div>
          <span className="text-xl font-bold">edu<span className="text-gradient-brand">_connect</span></span>
        </Link>

        <div className="mt-8 inline-flex w-fit items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 border border-emerald-200 text-xs font-medium text-emerald-700">
          <BadgeCheck className="size-3.5" /> Setting up your Mentor Profile
        </div>

        <h1 className="mt-6 text-4xl font-bold leading-tight">
          Help juniors make<br /> <span className="text-gradient-brand">the right choice</span>
        </h1>
        <p className="mt-4 text-muted-foreground max-w-md">
          Your real experience is worth more than any brochure. Share it with students who need it most.
        </p>

        {/* Step tracker */}
        <div className="mt-8 space-y-3 max-w-md">
          {steps.map((s, i) => {
            const isDone = i + 1 < step;
            const isActive = i + 1 === step;
            const Icon = s.icon;
            return (
              <div
                key={s.key}
                className={`flex items-center gap-3 rounded-2xl border p-3 transition ${
                  isActive
                    ? "border-primary/30 bg-primary/5 shadow-soft"
                    : isDone
                      ? "border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20 dark:border-emerald-800"
                      : "border-border/60 bg-card/60"
                }`}
              >
                <div className={`size-9 rounded-xl grid place-items-center ${
                  isActive ? "gradient-brand text-white" : isDone ? "bg-emerald-100 text-emerald-600" : "bg-muted text-muted-foreground"
                }`}>
                  {isDone ? <Check className="size-4" /> : <Icon className="size-4" />}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold">{s.label}</div>
                  <div className="text-[11px] text-muted-foreground">Step {i + 1} of {total}</div>
                </div>
                {isDone && <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">Done ✓</span>}
              </div>
            );
          })}
        </div>

        {/* Why become a mentor */}
        <div className="mt-8 bg-card rounded-2xl p-5 border border-border shadow-soft max-w-md">
          <div className="text-sm font-semibold mb-3">Why mentor on edu_connect?</div>
          {[
            { icon: Star, text: "Build your reputation & get rated", c: "text-amber-500" },
            { icon: MessageSquare, text: "Chat with motivated juniors", c: "text-sky-500" },
            { icon: Sparkles, text: "Share knowledge, make an impact", c: "text-violet-500" },
          ].map((b) => (
            <div key={b.text} className="flex items-center gap-3 mb-2 text-sm">
              <b.icon className={`size-4 ${b.c} shrink-0`} />
              {b.text}
            </div>
          ))}
        </div>

        <div className="relative flex-1 mt-6 min-h-[120px]">
          <RobotMascot size={120} className="absolute bottom-0 right-8" />
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex items-center justify-center p-6 lg:p-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-2xl bg-card rounded-3xl border border-border shadow-soft p-8 lg:p-10"
        >
          <div className="flex items-center justify-between text-sm">
            <span className="text-primary font-semibold">Step {step} of {total}</span>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">Senior Mentor Setup 🎓</span>
          </div>

          {/* Animated progress bar */}
          <div className="mt-4 h-1.5 rounded-full bg-muted overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-emerald-500"
              initial={{ width: 0 }}
              animate={{ width: `${((step - 1) / (total - 1)) * 100}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>

          {/* Stepper dots */}
          <div className="mt-4 flex items-center justify-between">
            {steps.map((s, i) => (
              <div key={s.key} className="flex-1 flex flex-col items-center relative">
                <motion.div
                  animate={i + 1 === step ? { scale: [1, 1.15, 1] } : {}}
                  transition={{ duration: 0.3 }}
                  className={`size-9 rounded-full grid place-items-center text-xs font-semibold border-2 transition-all ${
                    i + 1 === step
                      ? "gradient-brand text-white border-transparent shadow-glow"
                      : i + 1 < step
                        ? "bg-emerald-500 text-white border-transparent"
                        : "bg-card text-muted-foreground border-border"
                  }`}
                >
                  {i + 1 < step ? <Check className="size-4" /> : i + 1}
                </motion.div>
                <div className={`text-[11px] mt-2 font-medium transition-colors ${i + 1 === step ? "text-primary" : "text-muted-foreground"}`}>{s.label}</div>
                {i < steps.length - 1 && (
                  <div className={`absolute top-4 left-1/2 w-full h-0.5 -z-0 transition-all duration-500 ${i + 1 < step ? "bg-emerald-300" : "border-t border-dashed border-border"}`} />
                )}
              </div>
            ))}
          </div>

          {/* Step content */}
          <div className="mt-8 min-h-[360px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.2 }}
              >
                {step === 1 && <StepCollege data={data} onChange={handleChange} />}
                {step === 2 && <StepExpertise data={data} onChange={handleChange} />}
                {step === 3 && <StepAvailability data={data} onChange={handleChange} />}
                {step === 4 && <StepComplete data={data} />}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Nav buttons */}
          <div className="mt-8 flex items-center justify-between gap-3">
            <button
              onClick={back}
              disabled={step === 1 || saving}
              className="px-5 py-3 rounded-2xl border border-border text-sm font-medium flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-accent transition"
            >
              <ArrowLeft className="size-4" /> Back
            </button>
            <button
              onClick={next}
              disabled={saving}
              className="flex-1 max-w-xs py-3.5 rounded-2xl gradient-brand text-white font-medium flex items-center justify-center gap-2 shadow-glow hover:opacity-95 transition disabled:opacity-50"
            >
              {saving ? (
                <><Loader2 className="size-4 animate-spin" /> Saving...</>
              ) : (
                <>{step === total ? "Go to Dashboard" : "Continue"} <ArrowRight className="size-4" /></>
              )}
            </button>
          </div>
          <p className="mt-5 text-center text-xs text-muted-foreground">
            You can edit all of this later from your senior profile.
          </p>
        </motion.div>
      </div>
    </div>
  );
}

/* ── Step components ── */

function SectionHeader({ title, subtitle, icon: Icon }: any) {
  return (
    <div className="flex items-start gap-3 mb-6">
      <div className="size-11 rounded-2xl gradient-brand grid place-items-center text-white shadow-glow shrink-0">
        <Icon className="size-5" />
      </div>
      <div>
        <h2 className="text-2xl font-bold">{title}</h2>
        <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>
      </div>
    </div>
  );
}

function Chip({ active, onClick, children }: any) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition ${
        active
          ? "bg-emerald-500 text-white border-transparent shadow-soft"
          : "bg-background border-border hover:border-emerald-400/40 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function InputField({ icon: Icon, placeholder, label, type = "text", value, onChange, textarea = false }: any) {
  return (
    <div>
      {label && <label className="text-xs font-semibold text-muted-foreground">{label}</label>}
      <div className="relative mt-2">
        {Icon && !textarea && <Icon className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />}
        {textarea ? (
          <textarea
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            rows={3}
            className="w-full px-4 py-3.5 rounded-2xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary/30 transition text-sm resize-none text-foreground"
          />
        ) : (
          <input
            type={type}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            className={`w-full ${Icon ? "pl-11" : "pl-4"} pr-4 py-3.5 rounded-2xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary/30 transition text-sm text-foreground`}
          />
        )}
      </div>
    </div>
  );
}

function StepCollege({ data, onChange }: { data: any; onChange: (f: any) => void }) {
  return (
    <div>
      <SectionHeader icon={Building2} title="Your College" subtitle="Tell us where you study — juniors will find you by college." />
      <div className="space-y-4">
        <InputField
          icon={Building2}
          label="College Name"
          placeholder="e.g. PSG College of Technology"
          value={data.college}
          onChange={(e: any) => onChange({ college: e.target.value })}
        />
        <div className="grid sm:grid-cols-2 gap-4">
          <InputField
            label="Branch / Department"
            placeholder="e.g. Computer Science"
            value={data.branch}
            onChange={(e: any) => onChange({ branch: e.target.value })}
          />
          <InputField
            icon={MapPin}
            label="City"
            placeholder="e.g. Coimbatore"
            value={data.city}
            onChange={(e: any) => onChange({ city: e.target.value })}
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-muted-foreground">Current Year</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {["2nd Year", "3rd Year", "4th Year", "Graduated"].map((y) => (
              <Chip key={y} active={data.year === y} onClick={() => onChange({ year: y })}>{y}</Chip>
            ))}
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-muted-foreground">Accommodation</label>
          <div className="mt-2 flex gap-2">
            {["Hosteller", "Day Scholar"].map((h) => (
              <Chip key={h} active={data.hostel === h} onClick={() => onChange({ hostel: h })}>{h}</Chip>
            ))}
          </div>
        </div>
        <InputField
          label="Short Bio (optional)"
          placeholder="Tell juniors a bit about yourself — placements, life at college, etc."
          value={data.bio}
          onChange={(e: any) => onChange({ bio: e.target.value })}
          textarea
        />

        {/* Live profile preview */}
        {(data.college || data.branch) && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20 p-4"
          >
            <div className="text-[10px] font-semibold text-emerald-600 mb-2 uppercase tracking-wide">Live Preview</div>
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-full gradient-brand grid place-items-center text-white font-bold text-sm shrink-0">
                {"U"}
              </div>
              <div>
                <div className="font-semibold text-sm flex items-center gap-1">You <BadgeCheck className="size-3.5 text-primary" /></div>
                <div className="text-xs text-muted-foreground">{data.college || "Your College"}</div>
                <div className="text-xs text-muted-foreground">{data.branch || "Branch"} · {data.year}</div>
              </div>
              <span className={`ml-auto text-[10px] px-2 py-0.5 rounded-full font-medium ${data.hostel === "Hosteller" ? "bg-sky-100 text-sky-600" : "bg-violet-100 text-violet-600"}`}>{data.hostel}</span>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

function StepExpertise({ data, onChange }: { data: any; onChange: (f: any) => void }) {
  const toggle = (t: string) => {
    if (data.topics.includes(t)) {
      onChange({ topics: data.topics.filter((x: string) => x !== t) });
    } else {
      onChange({ topics: [...data.topics, t] });
    }
  };

  return (
    <div>
      <SectionHeader icon={BookOpen} title="What can you help with?" subtitle="Select all the topics juniors can reach out to you about." />
      <div className="flex flex-wrap gap-2">
        {topicOptions.map((t, i) => (
          <motion.div
            key={t}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.03 }}
          >
            <Chip active={data.topics.includes(t)} onClick={() => toggle(t)}>{t}</Chip>
          </motion.div>
        ))}
      </div>
      <AnimatePresence>
        {data.topics.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -6, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -6, height: 0 }}
            className="mt-4 overflow-hidden"
          >
            <div className="p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between">
              <span className="text-sm text-emerald-700 dark:text-emerald-300 font-medium">✓ {data.topics.length} topic{data.topics.length > 1 ? "s" : ""} selected</span>
              <div className="flex flex-wrap gap-1 max-w-[60%] justify-end">
                {data.topics.slice(0, 3).map((t: string) => (
                  <span key={t} className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-700">{t}</span>
                ))}
                {data.topics.length > 3 && <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-700">+{data.topics.length - 3} more</span>}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StepAvailability({ data, onChange }: { data: any; onChange: (f: any) => void }) {
  return (
    <div>
      <SectionHeader icon={Clock} title="Your Availability" subtitle="Let juniors know when and how quickly you'll respond." />
      <div className="space-y-5">
        <div>
          <label className="text-xs font-semibold text-muted-foreground">Available Hours</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {["9 AM – 6 PM", "9 AM – 11 PM", "6 PM – 11 PM", "Weekends Only", "Flexible"].map((h) => (
              <Chip key={h} active={data.availableHours === h} onClick={() => onChange({ availableHours: h })}>{h}</Chip>
            ))}
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-muted-foreground">Expected Response Time</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {["< 30 mins", "< 1 hour", "A few hours", "Same day", "1–2 days"].map((r) => (
              <Chip key={r} active={data.responseTime === r} onClick={() => onChange({ responseTime: r })}>{r}</Chip>
            ))}
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-muted-foreground">Max queries per week you can handle</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {["5", "10", "15", "20", "Unlimited"].map((q) => (
              <Chip key={q} active={data.maxQueriesPerWeek === q} onClick={() => onChange({ maxQueriesPerWeek: q })}>{q}</Chip>
            ))}
          </div>
        </div>
        {/* Summary card */}
        <div className="rounded-2xl border border-border bg-muted/30 p-4 text-sm space-y-2">
          <div className="font-semibold text-sm mb-2">📋 Your Profile Summary</div>
          <div className="flex gap-2 flex-wrap text-xs">
            <span className="px-2 py-1 bg-card rounded-lg border">{data.college || "College"}</span>
            <span className="px-2 py-1 bg-card rounded-lg border">{data.branch || "Branch"} · {data.year}</span>
            <span className="px-2 py-1 bg-card rounded-lg border">{data.hostel}</span>
            <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-lg">{data.topics.length} topics</span>
            <span className="px-2 py-1 bg-card rounded-lg border">⏱ {data.availableHours}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function StepComplete({ data }: { data: any }) {
  return (
    <div className="text-center py-4">
      {/* Animated success icon */}
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", damping: 12, stiffness: 200 }}
        className="mx-auto size-20 rounded-3xl bg-emerald-500 grid place-items-center text-white shadow-lg"
      >
        <PartyPopper className="size-9" />
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <h2 className="mt-5 text-3xl font-bold">You're all set! 🎉</h2>
        <p className="mt-2 text-muted-foreground max-w-sm mx-auto text-sm">
          Your mentor profile is live! Juniors from <strong className="text-foreground">{data.college || "your college"}</strong> can now find and chat with you.
        </p>
      </motion.div>

      <div className="mt-5 grid grid-cols-3 gap-3 max-w-sm mx-auto">
        {[
          { v: data.topics.length > 0 ? `${data.topics.length}` : "5", l: "Topics Listed", emoji: "📚" },
          { v: data.responseTime || "< 30 mins", l: "Response Time", emoji: "⚡" },
          { v: data.maxQueriesPerWeek || "10", l: "Queries / Week", emoji: "💬" },
        ].map((s, i) => (
          <motion.div
            key={s.l}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.1 }}
            className="rounded-2xl border border-border bg-background p-4 hover:shadow-soft transition"
          >
            <div className="text-2xl mb-1">{s.emoji}</div>
            <div className="text-lg font-bold text-gradient-brand">{s.v}</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">{s.l}</div>
          </motion.div>
        ))}
      </div>

      {/* Profile preview teaser */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="mt-5 mx-auto max-w-sm bg-card rounded-2xl p-4 border border-border shadow-soft text-left"
      >
        <div className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide">Your Profile Preview</div>
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-full gradient-brand grid place-items-center text-white font-bold text-sm shrink-0">U</div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-sm flex items-center gap-1">You <BadgeCheck className="size-3.5 text-primary" /></div>
            <div className="text-xs text-muted-foreground truncate">{data.college || "Your College"} · {data.branch || "Branch"}</div>
          </div>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">● Online</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {data.topics.slice(0, 4).map((t: string) => (
            <span key={t} className="text-[10px] px-2 py-0.5 rounded-md bg-accent text-primary">{t}</span>
          ))}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
        className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-100 text-emerald-700 text-sm font-medium"
      >
        <BadgeCheck className="size-4" /> Verification pending · admin reviews within 24h
      </motion.div>
    </div>
  );
}
