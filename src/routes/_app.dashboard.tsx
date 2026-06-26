import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Bookmark, MessageSquare, Scale, Star, ArrowRight, Heart, Sparkles, Building2, Target, Activity, BarChart3, Loader2 } from "lucide-react";
import { RobotMascot } from "@/components/Mascots";
import { useColleges } from "@/hooks/useColleges";
import { useAuth } from "@/hooks/useAuth";
import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import type { Conversation } from "@/types/chat";
import { formatDistanceToNow } from "date-fns";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Edu_Connect" }, { name: "description", content: "Your college journey command center" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user, userData } = useAuth();
  const { colleges, loading: collegesLoading } = useColleges();
  const [chats, setChats] = useState<Conversation[]>([]);

  useEffect(() => {
    if (!user) return;
    const fetchChats = async () => {
      try {
        const q = query(collection(db, "conversations"), where("juniorId", "==", user.uid));
        const snapshot = await getDocs(q);
        const fetched = snapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() } as Conversation))
          .sort((a, b) => new Date(b.createdAt as string).getTime() - new Date(a.createdAt as string).getTime());
        setChats(fetched);
      } catch (err) {
        console.error("Failed to fetch chats:", err);
      }
    };
    fetchChats();
  }, [user]);

  const stats = [
    { v: 12, l: "Saved Colleges", sub: "3 new matches today", icon: Bookmark, c: "bg-violet-100 text-violet-600" },
    { v: chats.length, l: "Connected Seniors", sub: "Pending & Active chats", icon: MessageSquare, c: "bg-emerald-100 text-emerald-600" },
    { v: 4, l: "Comparisons", sub: "Last: VIT vs SRM", icon: Scale, c: "bg-amber-100 text-amber-600" },
    { v: 28, l: "Reviews Read", sub: "Thanks for exploring!", icon: Star, c: "bg-sky-100 text-sky-600" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">Good Evening, {userData?.fullName || "Aspirant"}! 👋</h1>
          <p className="text-muted-foreground mt-1 text-sm">Here's what's happening with your college journey today.</p>
        </div>
        <button className="hidden md:flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-card text-sm font-medium hover:bg-accent transition">
          <Activity className="size-4" /> Customize Dashboard
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div key={s.l} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="bg-card rounded-2xl p-5 border border-border shadow-soft">
            <div className="flex items-center gap-3">
              <div className={`size-12 rounded-xl grid place-items-center ${s.c}`}><s.icon className="size-5" /></div>
              <div>
                <div className="text-3xl font-bold leading-none">{s.v}</div>
                <div className="text-sm font-medium mt-1">{s.l}</div>
              </div>
            </div>
            <div className="text-xs text-muted-foreground mt-3">{s.sub}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-card rounded-2xl p-6 border border-border shadow-soft">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-lg">Recommended for You</h2>
              <Link to="/explore" className="text-sm text-primary font-medium hover:underline">View All</Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {colleges.slice(0,3).map(c => (
                <motion.div key={c.id} whileHover={{ y: -4 }} className="rounded-2xl border border-border overflow-hidden bg-background">
                  <div className="h-32 gradient-brand relative">
                    <div className="absolute top-3 left-3 text-xs font-semibold px-2 py-1 rounded-md bg-white/95 text-primary">{c.match}% Match</div>
                    <button className="absolute top-3 right-3 size-8 rounded-full bg-white/95 grid place-items-center"><Heart className="size-4" /></button>
                  </div>
                  <div className="p-4">
                    <div className="font-semibold text-sm">{c.name}</div>
                    <div className="text-xs text-muted-foreground mt-1">📍 {c.location}</div>
                    <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
                      <div>
                        <div className="text-muted-foreground">Avg Package</div>
                        <div className="font-bold">{c.package}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Placement</div>
                        <div className="font-bold">{c.placement}</div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          <section className="bg-card rounded-2xl p-6 border border-border shadow-soft">
            <h2 className="font-semibold text-lg mb-4">Continue Your Journey</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { t: "Explore Colleges", d: "Find the best colleges", icon: Building2, c: "bg-violet-100 text-violet-600", to: "/explore" },
                { t: "Compare Colleges", d: "Compare up to 3 colleges", icon: Scale, c: "bg-emerald-100 text-emerald-600", to: "/compare" },
                { t: "Talk to Seniors", d: "Real insights from seniors", icon: MessageSquare, c: "bg-amber-100 text-amber-600", to: "/seniors" },
                { t: "Admission Predictor", d: "Check your chances", icon: BarChart3, c: "bg-sky-100 text-sky-600", to: "/predictor" },
              ].map(j => (
                <Link key={j.t} to={j.to} className="rounded-2xl border border-border p-4 hover:shadow-soft hover:border-primary/30 transition group">
                  <div className={`size-10 rounded-xl grid place-items-center ${j.c}`}><j.icon className="size-4" /></div>
                  <div className="font-semibold text-sm mt-3">{j.t}</div>
                  <div className="text-xs text-muted-foreground mt-1">{j.d}</div>
                  <ArrowRight className="size-4 text-primary mt-3 group-hover:translate-x-1 transition" />
                </Link>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl p-6 gradient-brand text-white relative overflow-hidden shadow-glow">
            <div className="absolute -top-10 -right-10 size-40 rounded-full bg-white/10" />
            <div className="flex items-start gap-3 relative">
              <div className="flex-1">
                <h3 className="font-semibold text-lg">Ask AI Anything! 🤖</h3>
                <p className="text-sm opacity-90 mt-1 leading-relaxed">Get instant answers about colleges, placements, fees, cutoffs and more.</p>
                <Link to="/ai" className="mt-4 inline-flex items-center gap-2 bg-white text-primary px-4 py-2 rounded-xl text-sm font-medium hover:bg-white/95 transition">
                  Start Chat <ArrowRight className="size-4" />
                </Link>
              </div>
              <RobotMascot size={84} />
            </div>
          </section>

          <section className="bg-card rounded-2xl p-6 border border-border shadow-soft">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">Your Chat Requests</h3>
              <Link to="/seniors" className="text-xs text-primary font-medium">Find Seniors</Link>
            </div>
            
            {chats.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground text-sm">
                <MessageSquare className="size-8 mx-auto mb-2 opacity-30" />
                <p>No chat requests yet.</p>
              </div>
            ) : (
              <ul className="space-y-3 text-sm">
                {chats.slice(0, 5).map(chat => (
                  <li key={chat.id} className="flex items-center gap-3">
                    <div className="size-8 rounded-lg gradient-brand text-white grid place-items-center font-bold text-xs shrink-0">
                      {chat.seniorName?.[0]?.toUpperCase() || "S"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="truncate font-medium">{chat.seniorName}</div>
                      <div className="text-xs text-muted-foreground flex items-center gap-2">
                        <span className={`inline-block size-1.5 rounded-full ${chat.status === "pending" ? "bg-amber-500" : chat.status === "accepted" ? "bg-emerald-500" : "bg-destructive"}`} />
                        {chat.status === "pending" ? "Pending Approval" : chat.status === "accepted" ? "Active Chat" : "Blocked"}
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {chat.createdAt ? formatDistanceToNow(new Date(chat.createdAt as string), { addSuffix: true }) : "recently"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="bg-card rounded-2xl p-6 border border-border shadow-soft">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Your Progress</h3>
              <span className="text-xs text-muted-foreground">65% Completed</span>
            </div>
            <div className="flex items-center gap-5">
              <div className="relative size-24 shrink-0">
                <svg viewBox="0 0 36 36" className="size-24 -rotate-90">
                  <circle cx="18" cy="18" r="15" fill="none" stroke="var(--muted)" strokeWidth="3" />
                  <circle cx="18" cy="18" r="15" fill="none" stroke="url(#g)" strokeWidth="3" strokeDasharray="65 100" strokeLinecap="round" />
                  <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stopColor="#6D4AFF" /><stop offset="1" stopColor="#A78BFA" /></linearGradient></defs>
                </svg>
                <div className="absolute inset-0 grid place-items-center text-lg font-bold">65%</div>
              </div>
              <ul className="text-xs space-y-2 flex-1">
                {[["Profile Completed",true],["Interests Selected",true],["Saved Colleges",true],["Talked to Senior",false],["Used Predictor",false]].map(([t,d])=>(
                  <li key={t as string} className="flex items-center gap-2">
                    <span className={`size-4 rounded-full grid place-items-center ${d ? "bg-success/15 text-success" : "border border-border"}`}>{d && <Sparkles className="size-2.5" />}</span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 flex items-center justify-between shadow-soft">
        <div className="flex items-center gap-3">
          <div className="size-11 rounded-xl bg-amber-100 text-amber-600 grid place-items-center"><Target className="size-5" /></div>
          <div>
            <div className="text-xs text-muted-foreground">Upcoming · <span className="font-semibold text-amber-600">Important</span></div>
            <div className="font-semibold">JEE Main Result 2024 · <span className="font-normal text-muted-foreground">25 Apr 2024</span></div>
          </div>
        </div>
        <button className="px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-accent transition">🔔 Set Reminder</button>
      </div>
    </div>
  );
}
