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
  Target,
  Settings2,
  PartyPopper,
  MapPin,
  Calendar,
  Wallet,
  Building2,
} from "lucide-react";
import { RobotMascot, StudentMascot } from "@/components/Mascots";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Onboarding — Edu_Connect" },
      { name: "description", content: "Tell us about yourself so we can personalize your college discovery." },
    ],
  }),
  component: Onboarding,
});

const steps = [
  { key: "You", label: "You", icon: GraduationCap },
  { key: "Interests", label: "Interests", icon: BookOpen },
  { key: "Goals", label: "Goals", icon: Target },
  { key: "Preferences", label: "Preferences", icon: Settings2 },
  { key: "Complete", label: "Complete", icon: PartyPopper },
];

function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1..5
  const total = steps.length;

  const next = () => {
    if (step < total) setStep(step + 1);
    else navigate({ to: "/dashboard" });
  };
  const back = () => step > 1 && setStep(step - 1);

  return (
    <div className="min-h-screen grid lg:grid-cols-[1fr_1.2fr] bg-gradient-to-br from-accent via-background to-background">
      {/* Left visual panel */}
      <div className="relative hidden lg:flex flex-col p-10 overflow-hidden">
        <Link to="/" className="flex items-center gap-2">
          <div className="size-10 rounded-xl gradient-brand grid place-items-center shadow-glow">
            <GraduationCap className="size-5 text-white" />
          </div>
          <span className="text-xl font-bold">
            edu<span className="text-gradient-brand">_connect</span>
          </span>
        </Link>

        <div className="mt-8 inline-flex w-fit items-center gap-2 px-4 py-1.5 rounded-full bg-card border border-border text-xs font-medium shadow-soft">
          <Sparkles className="size-3.5 text-primary" /> Personalizing your journey
        </div>

        <h1 className="mt-6 text-4xl font-bold leading-tight">
          A few quick questions to
          <br /> <span className="text-gradient-brand">tailor everything</span>
        </h1>
        <p className="mt-4 text-muted-foreground max-w-md">
          The more we know, the smarter your recommendations, mentor matches, and admission predictions become.
        </p>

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
                      ? "border-border bg-card"
                      : "border-border/60 bg-card/60"
                }`}
              >
                <div
                  className={`size-9 rounded-xl grid place-items-center ${
                    isActive
                      ? "gradient-brand text-white"
                      : isDone
                        ? "bg-primary/10 text-primary"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {isDone ? <Check className="size-4" /> : <Icon className="size-4" />}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold">{s.label}</div>
                  <div className="text-[11px] text-muted-foreground">Step {i + 1} of {total}</div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="relative flex-1 mt-6 min-h-[160px]">
          <StudentMascot size={260} className="absolute bottom-0 left-4" />
          <RobotMascot size={100} className="absolute bottom-24 right-8" />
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
            <span className="text-muted-foreground">Almost there ✨</span>
          </div>

          {/* Stepper */}
          <div className="mt-5 flex items-center justify-between">
            {steps.map((s, i) => (
              <div key={s.key} className="flex-1 flex flex-col items-center relative">
                <div
                  className={`size-9 rounded-full grid place-items-center text-xs font-semibold border-2 ${
                    i + 1 === step
                      ? "gradient-brand text-white border-transparent"
                      : i + 1 < step
                        ? "bg-primary text-white border-transparent"
                        : "bg-card text-muted-foreground border-border"
                  }`}
                >
                  {i + 1 < step ? <Check className="size-4" /> : i + 1}
                </div>
                <div className="text-[11px] mt-2 text-muted-foreground">{s.label}</div>
                {i < steps.length - 1 && (
                  <div className="absolute top-4 left-1/2 w-full h-0.5 border-t border-dashed border-border -z-0" />
                )}
              </div>
            ))}
          </div>

          {/* Animated step content */}
          <div className="mt-8 min-h-[360px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.2 }}
              >
                {step === 1 && <StepYou />}
                {step === 2 && <StepInterests />}
                {step === 3 && <StepGoals />}
                {step === 4 && <StepPreferences />}
                {step === 5 && <StepComplete />}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Nav buttons */}
          <div className="mt-8 flex items-center justify-between gap-3">
            <button
              onClick={back}
              disabled={step === 1}
              className="px-5 py-3 rounded-2xl border border-border text-sm font-medium flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-accent transition"
            >
              <ArrowLeft className="size-4" /> Back
            </button>
            <button
              onClick={next}
              className="flex-1 max-w-xs py-3.5 rounded-2xl gradient-brand text-white font-medium flex items-center justify-center gap-2 shadow-glow hover:opacity-95 transition"
            >
              {step === total ? "Go to Dashboard" : "Continue"} <ArrowRight className="size-4" />
            </button>
          </div>

          <p className="mt-5 text-center text-xs text-muted-foreground">
            You can edit all of this later from your profile.
          </p>
        </motion.div>
      </div>
    </div>
  );
}

/* ---------- Step content ---------- */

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
          ? "gradient-brand text-white border-transparent shadow-soft"
          : "bg-background border-border hover:border-primary/40 hover:bg-accent"
      }`}
    >
      {children}
    </button>
  );
}

function Toggleable({ options }: { options: string[] }) {
  const [sel, setSel] = useState<string[]>([]);
  const toggle = (o: string) =>
    setSel((s) => (s.includes(o) ? s.filter((x) => x !== o) : [...s, o]));
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <Chip key={o} active={sel.includes(o)} onClick={() => toggle(o)}>
          {o}
        </Chip>
      ))}
    </div>
  );
}

function StepYou() {
  const [grade, setGrade] = useState("Class 12");
  return (
    <div>
      <SectionHeader icon={GraduationCap} title="Tell us about you" subtitle="Helps us match the right colleges and mentors." />
      <div className="space-y-5">
        <div>
          <label className="text-xs font-semibold text-muted-foreground">I'm currently in</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {["Class 10", "Class 12", "JEE Aspirant", "NEET Aspirant", "Graduated"].map((g) => (
              <Chip key={g} active={grade === g} onClick={() => setGrade(g)}>
                {g}
              </Chip>
            ))}
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Input icon={MapPin} placeholder="City / State" label="Location" />
          <Input icon={Calendar} placeholder="e.g. 2026" label="Target Year" />
        </div>
        <Input placeholder="Your current school / coaching" label="School" />
      </div>
    </div>
  );
}

function StepInterests() {
  return (
    <div>
      <SectionHeader
        icon={BookOpen}
        title="What interests you?"
        subtitle="Pick all the fields you're curious about — no wrong answers."
      />
      <Toggleable
        options={[
          "Engineering",
          "Medical",
          "Computer Science",
          "AI / ML",
          "Design",
          "Business",
          "Law",
          "Architecture",
          "Pure Sciences",
          "Commerce",
          "Liberal Arts",
          "Psychology",
        ]}
      />
      <div className="mt-6">
        <label className="text-xs font-semibold text-muted-foreground">Favorite subjects</label>
        <div className="mt-2">
          <Toggleable options={["Math", "Physics", "Chemistry", "Biology", "English", "Economics", "CS"]} />
        </div>
      </div>
    </div>
  );
}

function StepGoals() {
  return (
    <div>
      <SectionHeader icon={Target} title="What's your goal?" subtitle="We'll shape recommendations around what you want next." />
      <div className="grid sm:grid-cols-2 gap-3">
        {[
          { t: "Get into a Top College", d: "IIT, NIT, AIIMS, BITS, IIIT" },
          { t: "Explore Career Paths", d: "Not sure yet — help me decide" },
          { t: "Crack JEE / NEET", d: "Need prep + college strategy" },
          { t: "Study Abroad", d: "Global universities & scholarships" },
        ].map((g) => (
          <GoalCard key={g.t} title={g.t} desc={g.d} />
        ))}
      </div>
    </div>
  );
}

function GoalCard({ title, desc }: { title: string; desc: string }) {
  const [on, setOn] = useState(false);
  return (
    <button
      type="button"
      onClick={() => setOn(!on)}
      className={`text-left p-4 rounded-2xl border transition ${
        on ? "border-primary bg-primary/5 shadow-soft" : "border-border bg-background hover:border-primary/40"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`size-5 rounded-md grid place-items-center mt-0.5 ${
            on ? "gradient-brand text-white" : "border border-border"
          }`}
        >
          {on && <Check className="size-3.5" />}
        </div>
        <div>
          <div className="font-semibold text-sm">{title}</div>
          <div className="text-xs text-muted-foreground mt-0.5">{desc}</div>
        </div>
      </div>
    </button>
  );
}

function StepPreferences() {
  return (
    <div>
      <SectionHeader icon={Settings2} title="Your preferences" subtitle="Filter the noise. Show only what matters to you." />
      <div className="space-y-5">
        <div>
          <label className="text-xs font-semibold text-muted-foreground">Preferred location</label>
          <div className="mt-2">
            <Toggleable options={["Any", "North", "South", "East", "West", "Metro Cities", "Abroad"]} />
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-muted-foreground">Budget range</label>
          <div className="mt-2">
            <Toggleable options={["< 2L / yr", "2L - 5L", "5L - 10L", "10L+", "Need scholarship"]} />
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Input icon={Building2} placeholder="Govt / Private / Both" label="College Type" />
          <Input icon={Wallet} placeholder="Optional" label="Family income" />
        </div>
      </div>
    </div>
  );
}

function StepComplete() {
  return (
    <div className="text-center py-6">
      <div className="mx-auto size-20 rounded-3xl gradient-brand grid place-items-center text-white shadow-glow">
        <PartyPopper className="size-9" />
      </div>
      <h2 className="mt-6 text-3xl font-bold">You're all set! 🎉</h2>
      <p className="mt-2 text-muted-foreground max-w-md mx-auto">
        We've personalized your dashboard with college matches, mentor suggestions, and an admission predictor based on
        your profile.
      </p>
      <div className="mt-6 grid grid-cols-3 gap-3 max-w-md mx-auto">
        {[
          { v: "12", l: "Matched Colleges" },
          { v: "8", l: "Recommended Seniors" },
          { v: "92%", l: "Profile Strength" },
        ].map((s) => (
          <div key={s.l} className="rounded-2xl border border-border bg-background p-4">
            <div className="text-xl font-bold text-gradient-brand">{s.v}</div>
            <div className="text-[11px] text-muted-foreground mt-1">{s.l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Input({ icon: Icon, placeholder, label, type = "text" }: any) {
  return (
    <div>
      {label && <label className="text-xs font-semibold text-muted-foreground">{label}</label>}
      <div className="relative mt-2">
        {Icon && <Icon className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />}
        <input
          type={type}
          placeholder={placeholder}
          className={`w-full ${Icon ? "pl-11" : "pl-4"} pr-4 py-3.5 rounded-2xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary/30 transition text-sm`}
        />
      </div>
    </div>
  );
}
