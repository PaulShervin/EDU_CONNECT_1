import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, User, Mail, Lock, Shield, GraduationCap, Loader2 } from "lucide-react";
import { RobotMascot, StudentMascot } from "@/components/Mascots";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Sign up — Edu_Connect" }, { name: "description", content: "Create your Edu_Connect account and start finding your perfect college." }] }),
  component: Signup,
});

function Signup() {
  const { signUp, logIn } = useAuth();
  const [isSignUp, setIsSignUp] = useState(true);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isSignUp) {
        if (!fullName.trim()) {
          toast.error("Please enter your full name");
          setLoading(false);
          return;
        }
        await signUp(email, password, fullName);
        toast.success("Account created successfully!");
        navigate({ to: "/onboarding" });
      } else {
        await logIn(email, password);
        toast.success("Welcome back!");
        navigate({ to: "/dashboard" });
      }
    } catch (error: any) {
      console.error(error);
      const message = error.message || "An error occurred. Please try again.";
      toast.error(message.replace("Firebase: ", ""));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-gradient-to-br from-accent via-background to-background">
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

      <div className="flex items-center justify-center p-6 lg:p-10">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-xl bg-card rounded-3xl border border-border shadow-soft p-8 lg:p-10">
          <div className="flex items-center justify-between text-sm">
            <span className="text-primary font-semibold">{isSignUp ? "Create account" : "Welcome back"}</span>
            <span className="text-muted-foreground">{isSignUp ? "Let's get started! 🎉" : "Ready to explore? 🚀"}</span>
          </div>

          <div className="mt-8">
            <h2 className="text-2xl font-bold">{isSignUp ? "Create your account 👋" : "Welcome back 👋"}</h2>
            <p className="text-sm text-muted-foreground mt-1">
              {isSignUp ? "Start your journey with edu_connect" : "Access your college command center"}
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-6 space-y-3"
            >
              {isSignUp && (
                <Field
                  icon={User}
                  placeholder="Full Name"
                  value={fullName}
                  onChange={(e: any) => setFullName(e.target.value)}
                />
              )}
              <Field
                icon={Mail}
                placeholder="Email Address"
                type="email"
                value={email}
                onChange={(e: any) => setEmail(e.target.value)}
              />
              <Field
                icon={Lock}
                placeholder="Password"
                type="password"
                value={password}
                onChange={(e: any) => setPassword(e.target.value)}
              />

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

              <button
                type="submit"
                disabled={loading}
                className="mt-5 w-full py-3.5 rounded-2xl gradient-brand text-white font-medium flex items-center justify-center gap-2 shadow-glow hover:opacity-95 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> Working...
                  </>
                ) : (
                  <>
                    {isSignUp ? "Continue" : "Log In"} <ArrowRight className="size-4" />
                  </>
                )}
              </button>
            </form>

            <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
              <div className="h-px flex-1 bg-border" />or continue with<div className="h-px flex-1 bg-border" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {["Google","Apple","Microsoft"].map(p=>(
                <button key={p} type="button" className="py-2.5 rounded-xl border border-border hover:bg-accent transition text-sm font-medium">{p}</button>
              ))}
            </div>
            <p className="mt-6 text-center text-sm text-muted-foreground">
              {isSignUp ? (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => setIsSignUp(false)}
                    className="text-primary font-semibold hover:underline"
                  >
                    Log in
                  </button>
                </>
              ) : (
                <>
                  Don't have an account?{" "}
                  <button
                    type="button"
                    onClick={() => setIsSignUp(true)}
                    className="text-primary font-semibold hover:underline"
                  >
                    Sign up
                  </button>
                </>
              )}
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function Field({ icon: Icon, placeholder, type = "text", value, onChange }: any) {
  return (
    <div className="relative">
      <Icon className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required
        className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary/30 transition text-sm"
      />
    </div>
  );
}

