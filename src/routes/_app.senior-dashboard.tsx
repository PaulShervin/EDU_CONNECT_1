import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare, Star, Eye, CheckCircle2, Clock, BadgeCheck, Sparkles,
  ArrowRight, Share2, Edit3, Settings2, TrendingUp, Users, Zap, Bell,
  ChevronRight, Award, LayoutDashboard, BookOpen, Flame, Copy, Check,
  Calendar, Trophy,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { seniors } from "@/lib/mock";
import { useState } from "react";
import { toast } from "sonner";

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

export default function SeniorDashboard() {
  const { userData } = useAuth();
  const mockSenior = seniors[0];
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeRequest, setActiveRequest] = useState<number | null>(null);

  const name = userData?.fullName || mockSenior.name;
  const college = userData?.college || mockSenior.college;
  const branch = userData?.branch || mockSenior.branch;
  const year = userData?.year || mockSenior.year;
  const initial = name[0]?.toUpperCase() || "S";

  const stats = [
    { v: mockSenior.chatRequests.length, l: "Pending Requests", icon: MessageSquare, c: "bg-violet-100 text-violet-600", dark: "from-violet-500", trend: "+2 today" },
    { v: mockSenior.answered, l: "Total Answered", icon: CheckCircle2, c: "bg-emerald-100 text-emerald-600", dark: "from-emerald-500", trend: "All time" },
    { v: mockSenior.rating, l: "Avg Rating", icon: Star, c: "bg-amber-100 text-amber-600", dark: "from-amber-400", trend: `${mockSenior.reviews} reviews` },
    { v: mockSenior.profileViews, l: "Profile Views", icon: Eye, c: "bg-sky-100 text-sky-600", dark: "from-sky-500", trend: "This week" },
  ];

  const profileItems = [
    { label: "College Verified", done: true },
    { label: "Bio Written", done: !!(userData?.bio) },
    { label: "Topics Set", done: (userData?.topics?.length ?? mockSenior.topics.length) > 0 },
    { label: "Profile Photo Added", done: !!(userData?.photoURL) },
    { label: "First Response Sent", done: mockSenior.answered > 0 },
  ];
  const strength = Math.round((profileItems.filter((i) => i.done).length / profileItems.length) * 100);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`https://educonnect.app/seniors/1`);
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
                    <Flame className="size-3.5" /> {mockSenior.answered} helped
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
              { label: "Rating", value: mockSenior.rating, icon: "⭐" },
              { label: "Answered", value: mockSenior.answered, icon: "✅" },
              { label: "Response", value: mockSenior.response, icon: "⚡" },
              { label: "Views", value: `${mockSenior.profileViews}+`, icon: "👀" },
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
                {mockSenior.chatRequests.filter((r) => !r.read).length > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-destructive text-destructive-foreground"
                  >
                    {mockSenior.chatRequests.filter((r) => !r.read).length} new
                  </motion.span>
                )}
              </div>
              <button className="text-sm text-primary font-medium hover:underline">View All</button>
            </div>

            {mockSenior.chatRequests.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground text-sm">
                <MessageSquare className="size-10 mx-auto mb-3 opacity-20" />
                No pending requests. Check back soon!
              </div>
            ) : (
              <div className="space-y-3">
                {mockSenior.chatRequests.map((req, i) => (
                  <motion.div
                    key={req.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.07 }}
                    onClick={() => setActiveRequest(activeRequest === req.id ? null : req.id)}
                    className={`rounded-2xl border transition cursor-pointer ${
                      !req.read ? "border-primary/20 bg-primary/3" : "border-border bg-background"
                    } ${activeRequest === req.id ? "shadow-md" : "hover:border-primary/20"}`}
                  >
                    <div className="flex items-start gap-4 p-4">
                      <div className="size-10 rounded-full gradient-brand grid place-items-center text-white font-semibold shrink-0 shadow-glow">
                        {req.avatar}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <div className="font-semibold text-sm">{req.name}</div>
                          {!req.read && <span className="size-2 rounded-full bg-primary block animate-pulse" />}
                          <span className="text-xs text-muted-foreground ml-auto">{req.time}</span>
                        </div>
                        <div className="text-sm text-muted-foreground mt-1 truncate">"{req.question}"</div>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); toast.success("Chat opened! (Coming soon)"); }}
                        className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl gradient-brand text-white text-xs font-semibold shadow-glow hover:opacity-90 transition"
                      >
                        Reply <ArrowRight className="size-3" />
                      </button>
                    </div>
                    {/* Expanded reply area */}
                    <AnimatePresence>
                      {activeRequest === req.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 pt-0 border-t border-border mt-0">
                            <div className="text-xs font-semibold text-muted-foreground mb-2 mt-3">Full question:</div>
                            <p className="text-sm bg-muted/50 rounded-xl p-3">"{req.question}"</p>
                            <div className="flex gap-2 mt-3">
                              <button
                                onClick={() => toast.success("Chat feature coming soon!")}
                                className="flex-1 py-2.5 rounded-xl gradient-brand text-white text-xs font-semibold shadow-glow flex items-center justify-center gap-2"
                              >
                                <MessageSquare className="size-3.5" /> Open Chat
                              </button>
                              <button className="px-4 py-2.5 rounded-xl border border-border text-xs font-medium hover:bg-accent transition">
                                Ignore
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Chats */}
          <section className="bg-card rounded-2xl p-6 border border-border shadow-soft">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-lg">Recent Chats</h2>
              <button className="text-sm text-primary font-medium hover:underline">All Chats</button>
            </div>
            {mockSenior.recentChats.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm">
                <Users className="size-10 mx-auto mb-3 opacity-20" />
                No recent chats yet.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {mockSenior.recentChats.map((chat, i) => (
                  <motion.div
                    key={chat.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-center gap-3 py-3 hover:bg-accent/40 rounded-xl px-2 -mx-2 transition cursor-pointer group"
                  >
                    <div className="size-10 rounded-full bg-gradient-to-br from-violet-400 to-sky-400 grid place-items-center font-semibold text-white shrink-0">
                      {chat.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm">{chat.name}</div>
                      <div className="text-xs text-muted-foreground truncate">{chat.last}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-muted-foreground">{chat.time}</span>
                      <ChevronRight className="size-4 text-muted-foreground group-hover:text-primary transition" />
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </section>

          {/* Quick Actions */}
          <section className="bg-card rounded-2xl p-6 border border-border shadow-soft">
            <h2 className="font-semibold text-lg mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { t: "Edit Profile", d: "Update your info", icon: Edit3, c: "bg-violet-100 text-violet-600", to: "/profile" },
                { t: "Set Availability", d: "Update your hours", icon: Settings2, c: "bg-emerald-100 text-emerald-600", to: "/profile" },
                { t: "Notifications", d: "See your alerts", icon: Bell, c: "bg-amber-100 text-amber-600", to: "/notifications" },
                { t: "View My Profile", d: "See junior's view", icon: Eye, c: "bg-sky-100 text-sky-600", to: "/seniors/1" },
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
                <div className="font-semibold text-sm text-white">You've helped {mockSenior.answered}+ juniors! 🎉</div>
                <div className="text-xs text-white/80 mt-1">Every answer changes a student's path.</div>
                <button
                  onClick={() => { navigator.clipboard.writeText("https://educonnect.app/seniors/1"); toast.success("Share link copied!"); }}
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
                <span>{userData?.availableHours ?? mockSenior.availableHours}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Zap className="size-4 text-amber-500" />
                <span>Responds in <strong>{mockSenior.response}</strong></span>
              </div>
              <div className="flex items-center gap-2.5">
                <MessageSquare className="size-4 text-muted-foreground" />
                <span>Max <strong>{userData?.maxQueriesPerWeek ?? mockSenior.maxQueriesPerWeek}</strong>/week</span>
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
              {(userData?.topics ?? mockSenior.topics).map((t: string) => (
                <span key={t} className="px-2.5 py-1 rounded-lg bg-accent text-primary text-xs font-medium">{t}</span>
              ))}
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
