import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight, User, Mail, Lock, Shield, GraduationCap, Loader2,
  BookOpen, CheckCircle2, Sparkles, MessageSquare, Star, Target, Eye, EyeOff
} from "lucide-react";
import { RobotMascot, StudentMascot } from "@/components/Mascots";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Sign up — Edu_Connect" }, { name: "description", content: "Create your Edu_Connect account and start finding your perfect college." }] }),
  component: Signup,
});

const juniorBenefits = [
  { icon: Target, text: "AI-matched college recommendations" },
  { icon: MessageSquare, text: "Chat with verified college seniors" },
  { icon: Star, text: "Read real campus reviews" },
];

const seniorBenefits = [
  { icon: Star, text: "Build your reputation & rating" },
  { icon: MessageSquare, text: "Help juniors make the right choice" },
  { icon: Sparkles, text: "Grow your personal mentor brand" },
];

function Signup() {
  const { signUp, logIn } = useAuth();
  const [isSignUp, setIsSignUp] = useState(true);
  const [role, setRole] = useState<"junior" | "senior">("junior");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isSignUp) {
        if (!fullName.trim()) { toast.error("Please enter your full name"); setLoading(false); return; }
        await signUp(email, password, fullName, role);
        toast.success("Account created successfully! 🎉");
        navigate({ to: role === "senior" ? "/senior-onboarding" : "/onboarding" });
      } else {
        await logIn(email, password);
        toast.success("Welcome back! 🚀");
        navigate({ to: "/dashboard" });
      }
    } catch (error: any) {
      toast.error((error.message || "An error occurred").replace("Firebase: ", ""));
    } finally {
      setLoading(false);
    }
  };

  const benefits = role === "junior" ? juniorBenefits : seniorBenefits;

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-gradient-to-br from-accent via-background to-background overflow-hidden">
      {/* ── Left visual panel ── */}
      <div className="relative hidden lg:flex flex-col p-10 overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute top-0 left-0 size-96 rounded-full bg-primary/5 -translate-x-1/2 -translate-y-1/2 blur-3xl" />
        <div className="absolute bottom-0 right-0 size-64 rounded-full bg-violet-300/10 translate-x-1/4 translate-y-1/4 blur-2xl" />

        <Link to="/" className="flex items-center gap-2 relative z-10">
          <div className="size-10 rounded-xl gradient-brand grid place-items-center shadow-glow">
            <GraduationCap className="size-5 text-white" />
          </div>
          <span className="text-xl font-bold">edu<span className="text-gradient-brand">_connect</span></span>
        </Link>

        <div className="mt-8 inline-flex w-fit items-center gap-2 px-4 py-1.5 rounded-full bg-card border border-border text-xs font-medium shadow-soft relative z-10">
          ✨ Your Future. Our Guidance. One Connection.
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={role}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="relative z-10"
          >
            <h1 className="mt-6 text-5xl font-bold leading-[1.05]">
              {role === "junior" ? (
                <>Let's find your<br /><span className="text-gradient-brand">perfect college</span></>
              ) : (
                <>Share your<br /><span className="text-gradient-brand">campus story</span></>
              )}
            </h1>
            <p className="mt-4 text-muted-foreground max-w-md">
              {role === "junior"
                ? "Join thousands of students making smarter decisions about their future."
                : "Help juniors navigate the path you've already walked. Your insights matter."}
            </p>

            {/* Role-specific benefits */}
            <div className="mt-6 space-y-3 max-w-sm">
              {benefits.map((b, i) => (
                <motion.div
                  key={b.text}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-3 bg-card rounded-2xl border border-border px-4 py-3 shadow-soft"
                >
                  <div className={`size-8 rounded-xl grid place-items-center shrink-0 ${role === "junior" ? "bg-violet-100 text-violet-600" : "bg-emerald-100 text-emerald-600"}`}>
                    <b.icon className="size-4" />
                  </div>
                  <span className="text-sm font-medium">{b.text}</span>
                  <CheckCircle2 className={`size-4 ml-auto shrink-0 ${role === "junior" ? "text-violet-500" : "text-emerald-500"}`} />
                </motion.div>
              ))}
            </div>

            {/* Stats */}
            <div className="mt-8 grid grid-cols-3 gap-3 max-w-md">
              {[
                { v: "50K+", l: "Students", c: "bg-violet-100 text-violet-600" },
                { v: "20K+", l: "Verified Seniors", c: "bg-sky-100 text-sky-600" },
                { v: "5K+", l: "Colleges", c: "bg-emerald-100 text-emerald-600" },
              ].map((s) => (
                <div key={s.l} className="bg-card rounded-2xl p-4 border border-border shadow-soft text-center">
                  <div className={`size-8 rounded-lg grid place-items-center ${s.c} mx-auto mb-2`}><GraduationCap className="size-4" /></div>
                  <div className="text-lg font-bold">{s.v}</div>
                  <div className="text-[10px] text-muted-foreground">{s.l}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="relative flex-1 mt-6">
          <StudentMascot size={300} className="absolute bottom-0 left-1/4" />
          <RobotMascot size={100} className="absolute bottom-28 right-12" />
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex items-center justify-center p-6 lg:p-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-xl bg-card rounded-3xl border border-border shadow-soft p-8 lg:p-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-primary font-semibold">{isSignUp ? "Create account" : "Welcome back"}</span>
            <span className="text-muted-foreground">{isSignUp ? "Let's get started! 🎉" : "Ready to explore? 🚀"}</span>
          </div>

          <div className="mt-6">
            <h2 className="text-2xl font-bold">{isSignUp ? "Create your account 👋" : "Welcome back 👋"}</h2>
            <p className="text-sm text-muted-foreground mt-1">
              {isSignUp ? "Start your journey with edu_connect" : "Access your college command center"}
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {isSignUp && (
                <AnimatePresence>
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    {/* ── Enhanced Role Picker ── */}
                    <div>
                      <div className="text-xs font-semibold text-muted-foreground mb-3 flex items-center gap-1.5">
                        <Sparkles className="size-3.5 text-primary" /> I am joining as a…
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {/* Junior card */}
                        <motion.button
                          id="role-junior"
                          type="button"
                          onClick={() => setRole("junior")}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className={`relative flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition-all overflow-hidden ${
                            role === "junior"
                              ? "border-primary bg-primary/5 shadow-soft"
                              : "border-border bg-background hover:border-primary/30 hover:bg-accent/30"
                          }`}
                        >
                          {role === "junior" && (
                            <motion.div
                              layoutId="role-glow"
                              className="absolute inset-0 bg-gradient-to-br from-violet-500/10 to-transparent"
                              initial={false}
                            />
                          )}
                          <div className={`relative size-12 rounded-2xl grid place-items-center transition-all ${
                            role === "junior" ? "gradient-brand text-white shadow-glow" : "bg-violet-100 text-violet-600"
                          }`}>
                            <GraduationCap className="size-6" />
                          </div>
                          <div className="text-center relative">
                            <div className="font-semibold">Junior</div>
                            <div className="text-[10px] text-muted-foreground mt-0.5">College Aspirant</div>
                          </div>
                          <AnimatePresence>
                            {role === "junior" && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                className="relative text-[10px] font-bold text-white bg-primary px-2.5 py-0.5 rounded-full"
                              >
                                ✓ Selected
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.button>

                        {/* Senior card */}
                        <motion.button
                          id="role-senior"
                          type="button"
                          onClick={() => setRole("senior")}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className={`relative flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition-all overflow-hidden ${
                            role === "senior"
                              ? "border-emerald-500 bg-emerald-50/60 shadow-soft dark:bg-emerald-950/20"
                              : "border-border bg-background hover:border-emerald-300 hover:bg-accent/30"
                          }`}
                        >
                          {role === "senior" && (
                            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent" />
                          )}
                          <div className={`relative size-12 rounded-2xl grid place-items-center transition-all ${
                            role === "senior" ? "bg-emerald-500 text-white shadow-lg" : "bg-emerald-100 text-emerald-600"
                          }`}>
                            <BookOpen className="size-6" />
                          </div>
                          <div className="text-center relative">
                            <div className="font-semibold">Senior</div>
                            <div className="text-[10px] text-muted-foreground mt-0.5">College Mentor</div>
                          </div>
                          <AnimatePresence>
                            {role === "senior" && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                className="relative text-[10px] font-bold text-white bg-emerald-500 px-2.5 py-0.5 rounded-full"
                              >
                                ✓ Selected
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.button>
                      </div>

                      {/* Role context hint */}
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={role}
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          className={`mt-2.5 px-3 py-2 rounded-xl text-xs font-medium ${
                            role === "junior"
                              ? "bg-violet-50 text-violet-700 dark:bg-violet-950/30 dark:text-violet-300 border border-violet-200 dark:border-violet-800"
                              : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                          }`}
                        >
                          {role === "junior"
                            ? "🎓 You'll explore colleges, compare options and chat with seniors"
                            : "🏫 You'll help juniors with real insights from your campus experience"}
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    <Field
                      icon={User}
                      placeholder="Full Name"
                      value={fullName}
                      onChange={(e: any) => setFullName(e.target.value)}
                    />
                  </motion.div>
                </AnimatePresence>
              )}

              <Field icon={Mail} placeholder="Email Address" type="email" value={email} onChange={(e: any) => setEmail(e.target.value)} />

              {/* Password with show/hide */}
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <input
                  type={showPass ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-11 pr-12 py-3.5 rounded-2xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary/30 transition text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition"
                >
                  {showPass ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>

              {/* Security badge */}
              <div className="flex items-center gap-3 rounded-2xl bg-accent/50 border border-accent p-3.5">
                <div className="size-9 rounded-xl gradient-brand grid place-items-center shrink-0">
                  <Shield className="size-4 text-white" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold">Your data is safe with us</div>
                  <div className="text-xs text-muted-foreground">We never share your information.</div>
                </div>
                <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
              </div>

              {/* Submit button */}
              <motion.button
                id="signup-submit"
                type="submit"
                disabled={loading}
                whileHover={{ scale: loading ? 1 : 1.01 }}
                whileTap={{ scale: loading ? 1 : 0.99 }}
                className="w-full py-3.5 rounded-2xl gradient-brand text-white font-semibold flex items-center justify-center gap-2 shadow-glow hover:opacity-95 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <><Loader2 className="size-4 animate-spin" /> Working...</>
                ) : (
                  <>{isSignUp ? (role === "senior" ? "Set Up My Mentor Profile" : "Start My College Journey") : "Log In"} <ArrowRight className="size-4" /></>
                )}
              </motion.button>
            </form>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
              <div className="h-px flex-1 bg-border" /> or continue with <div className="h-px flex-1 bg-border" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {["Google", "Apple", "Microsoft"].map((p) => (
                <button key={p} type="button" className="py-2.5 rounded-xl border border-border hover:bg-accent transition text-sm font-medium">
                  {p}
                </button>
              ))}
            </div>

            <p className="mt-5 text-center text-sm text-muted-foreground">
              {isSignUp ? (
                <>Already have an account?{" "}<button type="button" onClick={() => setIsSignUp(false)} className="text-primary font-semibold hover:underline">Log in</button></>
              ) : (
                <>Don't have an account?{" "}<button type="button" onClick={() => setIsSignUp(true)} className="text-primary font-semibold hover:underline">Sign up</button></>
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
