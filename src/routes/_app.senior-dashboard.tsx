import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare, Star, Eye, CheckCircle2, Clock, BadgeCheck, Sparkles,
  ArrowRight, Share2, Edit3, Settings2, TrendingUp, Users, Zap, Bell,
  ChevronRight, Award, LayoutDashboard, BookOpen, Flame, Copy, Check,
  Calendar, Trophy,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { fetchSeniorProfile, ensureSeniorProfileSynced } from "@/hooks/useSeniors";
import type { SeniorProfile } from "@/types/senior";
import type { Conversation } from "@/types/chat";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { db } from "@/lib/firebase";
import { collection, query, where, orderBy, getDocs } from "firebase/firestore";

export const Route = createFileRoute("/_app/senior-dashboard")({
  head: () => ({
    meta: [
      { title: "Senior Dashboard — Edu_Connect" },
      { name: "description", content: "Your mentor command center on edu_connect." },
    ],
  }),
  component: SeniorDashboard,
});

// ── Mini animated counter ──────────────────────────────────────────
function AnimatedNumber({ value, suffix = "" }: { value: number | string; suffix?: string }) {
  return (
    <motion.span
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="text-3xl font-bold leading-none"
    >
      {value}{suffix}
    </motion.span>
  );
}

// ── Circular progress ──────────────────────────────────────────────
function CircleProgress({ value, size = 72 }: { value: number; size?: number }) {
  const r = 26;
  const circ = 2 * Math.PI * r;
  const dash = (value / 100) * circ;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox="0 0 64 64" width={size} height={size} className="-rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" stroke="var(--muted)" strokeWidth="5" />
        <motion.circle
          cx="32" cy="32" r={r} fill="none"
          stroke="url(#dash-grad)" strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - dash }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
        <defs>
          <linearGradient id="dash-grad" x1="0" x2="1">
            <stop offset="0" stopColor="#6D4AFF" />
            <stop offset="1" stopColor="#A78BFA" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-sm font-bold">{value}%</div>
    </div>
  );
}

// ── Weekly bar chart ───────────────────────────────────────────────
const weekData = [
  { day: "M", views: 32 },
  { day: "T", views: 58 },
  { day: "W", views: 45 },
  { day: "T", views: 72 },
  { day: "F", views: 61 },
  { day: "S", views: 24 },
  { day: "S", views: 18 },
];

function WeekChart() {
  const max = Math.max(...weekData.map((d) => d.views));
  return (
    <div className="flex items-end gap-1.5 h-16">
      {weekData.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: `${(d.views / max) * 100}%` }}
            transition={{ delay: i * 0.06, duration: 0.4, ease: "easeOut" }}
            className="w-full rounded-t-lg gradient-brand opacity-80 min-h-[4px]"
          />
          <span className="text-[9px] text-muted-foreground">{d.day}</span>
        </div>
      ))}
    </div>
  );
}

function SeniorDashboard() {
  const { user, userData } = useAuth();
  const [seniorProfile, setSeniorProfile] = useState<SeniorProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [pendingRequests, setPendingRequests] = useState<Conversation[]>([]);

  // Fetch the real senior profile from Firestore
  useEffect(() => {
    if (!user?.uid) return;
    let cancelled = false;
    (async () => {
      setProfileLoading(true);
      // Ensure backward-compat: sync old users who only have users/{uid}
      await ensureSeniorProfileSynced(user.uid);
      const profile = await fetchSeniorProfile(user.uid);
      
      // Fetch pending requests
      const reqsQuery = query(
        collection(db, "conversations"),
        where("seniorId", "==", user.uid),
        where("status", "==", "pending")
      );
      const reqsSnapshot = await getDocs(reqsQuery);
      
      if (!cancelled) {
        setSeniorProfile(profile);
        const sortedReqs = reqsSnapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() } as Conversation))
          .sort((a, b) => new Date(b.createdAt as string).getTime() - new Date(a.createdAt as string).getTime());
          
        setPendingRequests(sortedReqs);
        setProfileLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user?.uid]);

  // Build display values — prefer Firestore senior profile, fall back to userData
  const name = seniorProfile?.fullName || userData?.fullName || "Senior";
  const college = seniorProfile?.college || userData?.college || "Your College";
  const branch = seniorProfile?.branch || userData?.branch || "";
  const year = seniorProfile?.year || userData?.year || "";
  const initial = name[0]?.toUpperCase() || "S";
  const photoURL = seniorProfile?.photoURL || userData?.photoURL || null;

  const answered = seniorProfile?.answered ?? 0;
  const rating = seniorProfile?.rating ?? 0;
  const reviews = seniorProfile?.reviews ?? 0;
  const profileViews = seniorProfile?.profileViews ?? 0;
  const responseTime = seniorProfile?.responseTime || userData?.responseTime || "—";
  const topics = seniorProfile?.topics ?? userData?.topics ?? [];
  const isVerified = seniorProfile?.isVerified ?? false;

  const stats = [
    { v: pendingRequests.length, l: "Pending Requests", icon: MessageSquare, c: "bg-violet-100 text-violet-600", trend: pendingRequests.length > 0 ? "Action needed" : "All caught up" },
    { v: answered, l: "Total Answered", icon: CheckCircle2, c: "bg-emerald-100 text-emerald-600", trend: "All time" },
    { v: rating, l: "Avg Rating", icon: Star, c: "bg-amber-100 text-amber-600", trend: `${reviews} reviews` },
    { v: profileViews, l: "Profile Views", icon: Eye, c: "bg-sky-100 text-sky-600", trend: "Total" },
  ];

  const profileItems = [
    { label: "Onboarding Completed", done: !!(seniorProfile?.onboardingCompleted || userData?.onboardingCompleted) },
    { label: "Bio Written", done: !!(seniorProfile?.bio || userData?.bio) },
    { label: "Topics Set", done: topics.length > 0 },
    { label: "Profile Photo Added", done: !!(photoURL) },
    { label: "First Response Sent", done: answered > 0 },
  ];
  const strength = Math.round((profileItems.filter((i) => i.done).length / profileItems.length) * 100);

  const handleCopyLink = () => {
    if (!user?.uid) return;
    navigator.clipboard.writeText(`${window.location.origin}/seniors/${user.uid}`);
    setCopiedLink(true);
    toast.success("Profile link copied! 🔗");
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* ── Hero Banner ── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative rounded-3xl overflow-hidden shadow-glow"
        style={{ background: "linear-gradient(135deg, #6D4AFF 0%, #7C3AED 40%, #0EA5E9 100%)" }}
      >
        {/* Decorative blobs */}
        <div className="absolute -top-16 -right-16 size-64 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-8 -left-8 size-40 rounded-full bg-white/5" />
        <div className="absolute top-4 left-1/3 size-20 rounded-full bg-white/5" />

        <div className="relative p-6 lg:p-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="size-16 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 grid place-items-center text-white font-bold text-2xl shadow-lg">
                {initial}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl lg:text-3xl font-bold text-white">Welcome back, {name.split(" ")[0]}! 🎓</h1>
                </div>
                <div className="mt-1 flex items-center gap-2 text-white/80 text-sm flex-wrap">
                  <span>{college}</span><span>·</span>
                  <span>{branch}</span><span>·</span>
                  <span>{year}</span>
                </div>
                <div className="mt-2 flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-sm text-white text-xs font-semibold border border-white/30">
                    <BadgeCheck className="size-3.5" /> Verified Senior
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400/30 text-white text-xs font-semibold border border-white/20">
                    <Flame className="size-3.5" /> {answered > 0 ? `${answered} helped` : "New mentor"}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={handleCopyLink}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 border border-white/20 text-white text-sm font-medium hover:bg-white/25 transition backdrop-blur-sm"
              >
                {copiedLink ? <Check className="size-4" /> : <Copy className="size-4" />}
                {copiedLink ? "Copied!" : "Copy Link"}
              </button>
              <Link
                to="/profile"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-primary text-sm font-medium hover:bg-white/90 transition shadow-lg"
              >
                <Edit3 className="size-4" /> Edit Profile
              </Link>
            </div>
          </div>

          {/* Quick mini stats inside banner */}
          <div className="mt-6 grid grid-cols-4 gap-3">
            {[
              { label: "Rating", value: rating > 0 ? rating.toFixed(1) : "New", icon: "⭐" },
              { label: "Answered", value: answered, icon: "✅" },
              { label: "Response", value: responseTime, icon: "⚡" },
              { label: "Views", value: `${profileViews}+`, icon: "👀" },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 px-3 py-2.5 text-center text-white">
                <div className="text-base">{s.icon}</div>
                <div className="font-bold text-lg leading-none mt-1">{s.value}</div>
                <div className="text-[10px] opacity-75 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* ── Stats cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div
            key={s.l}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="bg-card rounded-2xl p-5 border border-border shadow-soft hover:shadow-md transition group"
          >
            <div className="flex items-center gap-3">
              <div className={`size-12 rounded-xl grid place-items-center ${s.c} group-hover:scale-110 transition`}>
                <s.icon className="size-5" />
              </div>
              <div>
                <AnimatedNumber value={s.v} />
                <div className="text-sm font-medium mt-1 line-clamp-1">{s.l}</div>
              </div>
            </div>
            <div className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
              <TrendingUp className="size-3 text-emerald-500" />
              <span className="text-emerald-600 font-medium">{s.trend}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* ── Main 2-col layout ── */}
      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div className="space-y-6">

          {/* Pending Requests */}
          <section className="bg-card rounded-2xl p-6 border border-border shadow-soft">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <h2 className="font-semibold text-lg">Pending Requests</h2>
                {pendingRequests.length > 0 && (
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">
                    {pendingRequests.length} New
                  </span>
                )}
              </div>
              <Link to="/chat" className="text-sm text-primary font-medium hover:underline">
                View All
              </Link>
            </div>
            
            {pendingRequests.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground text-sm bg-accent/30 rounded-xl border border-dashed border-border">
                <MessageSquare className="size-8 mx-auto mb-3 opacity-30" />
                <p>No pending requests right now.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingRequests.slice(0, 3).map(req => (
                  <div key={req.id} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-background">
                    {req.juniorPhotoURL ? (
                      <img src={req.juniorPhotoURL} alt={req.juniorName} className="size-10 rounded-full object-cover" />
                    ) : (
                      <div className="size-10 rounded-full gradient-brand text-white grid place-items-center font-bold text-xs shadow-sm shrink-0">
                        {req.juniorName?.[0]?.toUpperCase() || "A"}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm truncate">{req.juniorName}</div>
                      <div className="text-xs text-muted-foreground truncate">"{req.firstMessage}"</div>
                    </div>
                    <Link to="/chat" className="px-3 py-1.5 rounded-lg gradient-brand text-white text-xs font-semibold shadow-glow hover:opacity-95 transition">
                      Review
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Chats — Phase 1: empty state */}
          <section className="bg-card rounded-2xl p-6 border border-border shadow-soft">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-lg">Recent Chats</h2>
              <button className="text-sm text-primary font-medium hover:underline">All Chats</button>
            </div>
            <div className="text-center py-8 text-muted-foreground text-sm">
              <Users className="size-10 mx-auto mb-3 opacity-20" />
              <p>Your chat history will show here. Real-time chat coming in Phase 2 🚀</p>
            </div>
          </section>

          {/* Quick Actions */}
          <section className="bg-card rounded-2xl p-6 border border-border shadow-soft">
            <h2 className="font-semibold text-lg mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { t: "Edit Profile", d: "Update your info", icon: Edit3, c: "bg-violet-100 text-violet-600", to: "/profile" },
                { t: "Set Availability", d: "Update your hours", icon: Settings2, c: "bg-emerald-100 text-emerald-600", to: "/profile" },
                { t: "Notifications", d: "See your alerts", icon: Bell, c: "bg-amber-100 text-amber-600", to: "/notifications" },
                { t: "View My Profile", d: "See junior's view", icon: Eye, c: "bg-sky-100 text-sky-600", to: user?.uid ? `/seniors/${user.uid}` : "/senior-dashboard" },
              ].map((a) => (
                <Link
                  key={a.t}
                  to={a.to}
                  className="rounded-2xl border border-border p-4 hover:shadow-soft hover:border-primary/30 transition group"
                >
                  <div className={`size-10 rounded-xl grid place-items-center ${a.c} group-hover:scale-110 transition`}><a.icon className="size-4" /></div>
                  <div className="font-semibold text-sm mt-3">{a.t}</div>
                  <div className="text-xs text-muted-foreground mt-1">{a.d}</div>
                  <ArrowRight className="size-4 text-primary mt-3 group-hover:translate-x-1 transition" />
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* ── Right sidebar ── */}
        <div className="space-y-5">
          {/* Profile Strength with ring */}
          <section className="bg-card rounded-2xl p-5 border border-border shadow-soft">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Profile Strength</h3>
              <Link to="/profile" className="text-xs text-primary font-medium hover:underline">Improve →</Link>
            </div>
            <div className="flex items-center gap-4 mb-4">
              <CircleProgress value={strength} size={72} />
              <div>
                <div className="font-bold text-lg">{strength}%</div>
                <div className="text-xs text-muted-foreground">
                  {strength >= 80 ? "🔥 Almost perfect!" : strength >= 60 ? "💪 Good progress" : "📝 Needs attention"}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {profileItems.filter((i) => i.done).length}/{profileItems.length} complete
                </div>
              </div>
            </div>
            <ul className="space-y-2">
              {profileItems.map((item) => (
                <li key={item.label} className="flex items-center gap-2.5 text-sm">
                  <span className={`size-5 rounded-full grid place-items-center shrink-0 transition ${item.done ? "bg-emerald-100 text-emerald-600" : "border border-dashed border-border text-muted-foreground"}`}>
                    {item.done ? <CheckMark className="size-3" /> : <span className="text-[8px]">○</span>}
                  </span>
                  <span className={item.done ? "text-foreground" : "text-muted-foreground"}>{item.label}</span>
                  {!item.done && <span className="ml-auto text-[10px] text-primary font-medium">Fix →</span>}
                </li>
              ))}
            </ul>
          </section>

          {/* Profile Views Chart */}
          <section className="bg-card rounded-2xl p-5 border border-border shadow-soft">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">Profile Views</h3>
              <span className="text-xs text-muted-foreground">This week</span>
            </div>
            <WeekChart />
            <div className="mt-3 flex items-center gap-1 text-xs text-emerald-600 font-medium">
              <TrendingUp className="size-3" /> +18% from last week
            </div>
          </section>

          {/* Milestone */}
          <div className="rounded-2xl p-5 shadow-lg relative overflow-hidden" style={{ background: "linear-gradient(135deg, #6D4AFF, #0EA5E9)" }}>
            <div className="absolute -top-6 -right-6 size-24 rounded-full bg-white/10" />
            <div className="relative flex items-start gap-3">
              <Award className="size-6 shrink-0 text-amber-300" />
              <div>
                <div className="font-semibold text-sm text-white">
                {answered > 0 ? `You've helped ${answered}+ juniors! 🎉` : "Welcome, mentor! 🎓"}
              </div>
                <div className="text-xs text-white/80 mt-1">Every answer changes a student's path.</div>
                <button
                  onClick={() => { if (user?.uid) { navigator.clipboard.writeText(`${window.location.origin}/seniors/${user.uid}`); toast.success("Share link copied!"); } }}
                  className="mt-3 bg-white/20 border border-white/30 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-white/30 transition flex items-center gap-1.5"
                >
                  <Share2 className="size-3" /> Share Achievement
                </button>
              </div>
            </div>
          </div>

          {/* Availability */}
          <section className="bg-card rounded-2xl p-5 border border-border shadow-soft">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">Availability</h3>
              <button className="text-xs text-primary font-medium hover:underline">Edit</button>
            </div>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-center gap-2.5">
                <Clock className="size-4 text-muted-foreground" />
                <span>{seniorProfile?.availableHours || userData?.availableHours || "Not set"}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Zap className="size-4 text-amber-500" />
                <span>Responds in <strong>{responseTime}</strong></span>
              </div>
              <div className="flex items-center gap-2.5">
                <MessageSquare className="size-4 text-muted-foreground" />
                <span>Max <strong>{seniorProfile?.maxQueriesPerWeek || userData?.maxQueriesPerWeek || "—"}</strong>/week</span>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs text-emerald-600 font-medium">
              <span className="size-2 rounded-full bg-emerald-500 block animate-pulse" /> Currently Online
            </div>
          </section>

          {/* Topics preview */}
          <section className="bg-card rounded-2xl p-5 border border-border shadow-soft">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">Your Topics</h3>
              <Link to="/profile" className="text-xs text-primary font-medium">Edit</Link>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {topics.length > 0 ? (
                topics.map((t: string) => (
                  <span key={t} className="px-2.5 py-1 rounded-lg bg-accent text-primary text-xs font-medium">{t}</span>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No topics set yet. <Link to="/profile" className="text-primary font-medium">Edit profile →</Link></p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function CheckMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={className} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="2,6 5,9 10,3" />
    </svg>
  );
}
