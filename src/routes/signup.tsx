import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, User, Mail, Lock, Shield, GraduationCap } from "lucide-react";
import { RobotMascot, StudentMascot } from "@/components/Mascots";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Sign up — Edu_Connect" }, { name: "description", content: "Create your Edu_Connect account and start finding your perfect college." }] }),
  component: Signup,
});

const steps = ["Account","You","Interests","Goals","Preferences","Complete"];

function Signup() {
  const [step] = useState(1);
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-gradient-to-br from-accent via-background to-background">
      {/* left */}
      <div className="relative hidden lg:flex flex-col p-10 overflow-hidden">
        <Link to="/" className="flex items-center gap-2">
          <div className="size-10 rounded-xl gradient-brand grid place-items-center shadow-glow">
            <GraduationCap className="size-5 text-white" />
          </div>
          <span className="text-xl font-bold">edu<span className="text-gradient-brand">_connect</span></span>
        </Link>
        <div className="mt-8 inline-flex w-fit items-center gap-2 px-4 py-1.5 rounded-full bg-card border border-border text-xs font-medium shadow-soft">
          ✨ Your Future. Our Guidance. One Connection.
        </div>
        <h1 className="mt-6 text-5xl font-bold leading-[1.05]">
          Let's find your<br /><span className="text-gradient-brand">perfect college</span>
        </h1>
        <p className="mt-4 text-muted-foreground max-w-md">Join thousands of students who are making smarter decisions about their future.</p>
        <div className="mt-8 grid grid-cols-3 gap-3 max-w-md">
          {[{v:"50K+",l:"Students Connected",c:"bg-violet-100 text-violet-600"},{v:"20K+",l:"Verified Seniors",c:"bg-sky-100 text-sky-600"},{v:"5K+",l:"Colleges Listed",c:"bg-emerald-100 text-emerald-600"}].map(s=>(
            <div key={s.l} className="bg-card rounded-2xl p-4 border border-border shadow-soft">
              <div className={`size-9 rounded-lg grid place-items-center ${s.c} mb-2`}><GraduationCap className="size-4" /></div>
              <div className="text-lg font-bold">{s.v}</div>
              <div className="text-[11px] text-muted-foreground">{s.l}</div>
            </div>
          ))}
        </div>
        <div className="relative flex-1 mt-6">
          <StudentMascot size={340} className="absolute bottom-0 left-1/4" />
          <RobotMascot size={110} className="absolute bottom-32 right-12" />
        </div>
      </div>

      {/* right */}
      <div className="flex items-center justify-center p-6 lg:p-10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-xl bg-card rounded-3xl border border-border shadow-soft p-8 lg:p-10">
          <div className="flex items-center justify-between text-sm">
            <span className="text-primary font-semibold">Step {step} of 6</span>
            <span className="text-muted-foreground">Let's get started! 🎉</span>
          </div>
          <div className="mt-5 flex items-center justify-between">
            {steps.map((s, i) => (
              <div key={s} className="flex-1 flex flex-col items-center relative">
                <div className={`size-9 rounded-full grid place-items-center text-xs font-semibold border-2 ${i+1===step ? "gradient-brand text-white border-transparent" : i+1<step ? "bg-primary text-white border-transparent" : "bg-card text-muted-foreground border-border"}`}>{i+1}</div>
                <div className="text-[11px] mt-2 text-muted-foreground">{s}</div>
                {i < steps.length-1 && <div className="absolute top-4 left-1/2 w-full h-0.5 border-t border-dashed border-border -z-0" />}
              </div>
            ))}
          </div>

          <div className="mt-8">
            <h2 className="text-2xl font-bold">Create your account 👋</h2>
            <p className="text-sm text-muted-foreground mt-1">Start your journey with edu_connect</p>

            <div className="mt-6 space-y-3">
              <Field icon={User} placeholder="Full Name" />
              <Field icon={Mail} placeholder="Email Address" type="email" />
              <Field icon={Lock} placeholder="Password" type="password" />
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-accent/50 border border-accent p-4">
              <div className="size-10 rounded-xl gradient-brand grid place-items-center shrink-0">
                <Shield className="size-4 text-white" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold">Your data is safe with us</div>
                <div className="text-xs text-muted-foreground">We never share your information with anyone.</div>
              </div>
              <Lock className="size-4 text-primary" />
            </div>

            <Link to="/dashboard" className="mt-5 w-full py-3.5 rounded-2xl gradient-brand text-white font-medium flex items-center justify-center gap-2 shadow-glow hover:opacity-95 transition">
              Continue <ArrowRight className="size-4" />
            </Link>

            <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
              <div className="h-px flex-1 bg-border" />or continue with<div className="h-px flex-1 bg-border" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {["Google","Apple","Microsoft"].map(p=>(
                <button key={p} className="py-2.5 rounded-xl border border-border hover:bg-accent transition text-sm font-medium">{p}</button>
              ))}
            </div>
            <p className="mt-6 text-center text-sm text-muted-foreground">
              Already have an account? <Link to="/dashboard" className="text-primary font-semibold">Log in</Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function Field({ icon: Icon, placeholder, type = "text" }: any) {
  return (
    <div className="relative">
      <Icon className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
      <input type={type} placeholder={placeholder} className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary/30 transition text-sm" />
    </div>
  );
}
