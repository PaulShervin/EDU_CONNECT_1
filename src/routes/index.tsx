import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, GraduationCap, MessageSquare, Building2, Scale, Target, Star, Check } from "lucide-react";
import { RobotMascot, StudentMascot } from "@/components/Mascots";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Edu_Connect — Your Future. Our Guidance. One Connection." },
      { name: "description", content: "AI-powered college discovery and senior mentorship for students. Explore colleges, talk to verified seniors, and predict your admission chances." },
      { property: "og:title", content: "Edu_Connect — Find your perfect college" },
      { property: "og:description", content: "AI-powered college discovery and senior mentorship platform for students." },
    ],
  }),
  component: Landing,
});

const features = [
  { icon: Building2, title: "Detailed College Reports", desc: "Placements, fees, campus life, infrastructure & more", color: "from-violet-500 to-purple-500" },
  { icon: MessageSquare, title: "Connect with Seniors", desc: "Chat with verified seniors from your dream college", color: "from-green-500 to-emerald-500" },
  { icon: Sparkles, title: "AI College Assistant", desc: "Get instant answers and personalized suggestions", color: "from-sky-500 to-blue-500" },
  { icon: Target, title: "Admission Predictor", desc: "Check your chances and find the best matches", color: "from-orange-500 to-amber-500" },
  { icon: Scale, title: "Compare Colleges", desc: "Side-by-side comparison to make informed decisions", color: "from-pink-500 to-rose-500" },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="size-9 rounded-xl gradient-brand grid place-items-center shadow-glow">
              <GraduationCap className="size-5 text-white" />
            </div>
            <span className="text-lg font-bold">edu<span className="text-gradient-brand">_connect</span></span>
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-foreground/70">
            <Link to="/explore" className="hover:text-foreground">Colleges</Link>
            <Link to="/compare" className="hover:text-foreground">Compare</Link>
            <Link to="/seniors" className="hover:text-foreground">Seniors</Link>
            <Link to="/ai" className="hover:text-foreground flex items-center gap-1">AI Assistant <Sparkles className="size-3.5 text-primary" /></Link>
            <Link to="/reviews" className="hover:text-foreground">Reviews</Link>
            <Link to="/predictor" className="hover:text-foreground">Predictor</Link>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/signup" className="px-4 py-2 text-sm font-medium rounded-xl border border-border hover:bg-accent transition">Log in</Link>
            <Link to="/signup" className="px-4 py-2 text-sm font-medium rounded-xl gradient-brand text-white shadow-glow hover:opacity-95 transition flex items-center gap-2">
              Get Started Free <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 -left-20 size-72 rounded-full bg-accent/40 blur-3xl" />
          <div className="absolute top-40 right-0 size-96 rounded-full bg-primary/10 blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-16 pb-12 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border bg-card text-xs font-medium shadow-soft">
              <Sparkles className="size-3.5 text-primary" /> Your Future. Our Guidance. One Connection.
            </div>
            <h1 className="mt-6 text-5xl lg:text-6xl font-bold tracking-tight leading-[1.05]">
              Explore. Connect.<br />
              <span className="text-gradient-brand">Choose the Best.</span>
            </h1>
            <p className="mt-5 text-lg text-muted-foreground max-w-lg">
              Connect with verified seniors, explore in-depth college insights, and get AI-powered guidance to make the right decision for your future.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/explore" className="px-5 py-3 rounded-xl gradient-brand text-white font-medium shadow-glow flex items-center gap-2 hover:opacity-95">
                Explore Colleges <ArrowRight className="size-4" />
              </Link>
              <Link to="/seniors" className="px-5 py-3 rounded-xl border border-border bg-card font-medium hover:bg-accent transition flex items-center gap-2">
                Talk to Seniors <MessageSquare className="size-4" />
              </Link>
            </div>
            <div className="mt-8 flex items-center gap-3">
              <div className="flex -space-x-2">
                {["bg-orange-400","bg-emerald-400","bg-sky-400"].map((c,i)=>(
                  <div key={i} className={`size-9 rounded-full border-2 border-background ${c}`} />
                ))}
              </div>
              <p className="text-sm text-muted-foreground">Trusted by <span className="font-semibold text-foreground underline decoration-primary">50K+</span> students across India</p>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative h-[500px] hidden lg:block">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-accent via-primary/10 to-transparent" />
            <div className="absolute top-12 left-12">
              <StudentMascot size={380} />
            </div>
            <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity }} className="absolute top-6 left-2 bg-card rounded-2xl p-3 shadow-soft border border-border w-52">
              <div className="flex items-center gap-2">
                <RobotMascot size={36} floating={false} />
                <div>
                  <div className="text-xs font-semibold">AI Assistant</div>
                  <div className="text-[11px] text-muted-foreground leading-tight">Ask anything about colleges & fees</div>
                </div>
              </div>
            </motion.div>
            <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity }} className="absolute top-4 right-0 bg-card rounded-2xl p-4 shadow-soft border border-border w-56">
              <div className="text-xs font-semibold mb-2">Talk to Seniors</div>
              <div className="flex -space-x-2">
                {["bg-violet-400","bg-amber-400","bg-emerald-400"].map((c,i)=>(<div key={i} className={`size-8 rounded-full border-2 border-card ${c}`} />))}
                <div className="size-8 rounded-full border-2 border-card bg-orange-100 text-orange-600 grid place-items-center text-[10px] font-bold">+120</div>
              </div>
              <div className="text-[11px] text-muted-foreground mt-2">Get real insights from verified seniors</div>
            </motion.div>
            <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 3.5, repeat: Infinity }} className="absolute bottom-6 right-2 bg-card rounded-2xl p-4 shadow-soft border border-border w-52">
              <div className="text-xs font-semibold">Placement Insights</div>
              <div className="text-[11px] text-muted-foreground">Average Package</div>
              <div className="text-2xl font-bold mt-1">8.4 <span className="text-xs text-success">LPA ↗</span></div>
            </motion.div>
          </motion.div>
        </div>

        {/* stats strip */}
        <div className="max-w-7xl mx-auto px-6 lg:px-8 pb-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { v: "5000+", l: "Colleges Listed", c: "bg-violet-100 text-violet-600" },
              { v: "50K+", l: "Active Students", c: "bg-emerald-100 text-emerald-600" },
              { v: "20K+", l: "Senior Mentors", c: "bg-amber-100 text-amber-600" },
              { v: "10K+", l: "Real Reviews", c: "bg-sky-100 text-sky-600" },
            ].map((s) => (
              <div key={s.l} className="bg-card rounded-2xl p-5 border border-border shadow-soft flex items-center gap-4">
                <div className={`size-12 rounded-xl grid place-items-center ${s.c}`}>
                  <Star className="size-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{s.v}</div>
                  <div className="text-xs text-muted-foreground">{s.l}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 pb-20">
        <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-4">
          {features.map((f) => (
            <motion.div key={f.title} whileHover={{ y: -4 }} className="bg-card rounded-2xl p-5 border border-border shadow-soft">
              <div className={`size-12 rounded-xl bg-gradient-to-br ${f.color} grid place-items-center text-white mb-3`}>
                <f.icon className="size-5" />
              </div>
              <div className="font-semibold">{f.title}</div>
              <div className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{f.desc}</div>
              <div className="mt-3 size-8 rounded-full grid place-items-center bg-accent text-primary">
                <ArrowRight className="size-4" />
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8 flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="size-7 rounded-lg gradient-brand grid place-items-center"><GraduationCap className="size-4 text-white" /></div>
            <span>© 2026 Edu_Connect. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6">
            <a className="hover:text-foreground">Privacy</a>
            <a className="hover:text-foreground">Terms</a>
            <a className="hover:text-foreground">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
