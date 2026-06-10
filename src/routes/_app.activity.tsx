import { createFileRoute } from "@tanstack/react-router";
import { Activity, Eye, Bookmark, Users, MessageSquare, BarChart3, Check, Flag, Sparkles, MapPin, Code, Building2, TrendingUp, ArrowRight } from "lucide-react";
import { activity } from "@/lib/mock";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

export const Route = createFileRoute("/_app/activity")({
  head: () => ({ meta: [{ title: "My Activity — Edu_Connect" }, { name: "description", content: "Your college journey timeline, decision readiness and AI insights." }] }),
  component: MyActivity,
});

const stats = [
  { v: 28, l: "Colleges Viewed", c: "bg-violet-100 text-violet-600", i: Eye, sub: "↑ 16% vs last month" },
  { v: 8, l: "Colleges Saved", c: "bg-sky-100 text-sky-600", i: Bookmark, sub: "↑ 14% vs last month" },
  { v: 5, l: "Seniors Connected", c: "bg-emerald-100 text-emerald-600", i: Users, sub: "↑ 25% vs last month" },
  { v: 32, l: "AI Questions Asked", c: "bg-rose-100 text-rose-600", i: MessageSquare, sub: "↑ 33% vs last month" },
  { v: 7, l: "Predictions Made", c: "bg-amber-100 text-amber-600", i: BarChart3, sub: "↑ 40% vs last month" },
];

const journey = [
  ["Interests Selected","You've selected your academic interests","12 Apr 2024", true],
  ["Colleges Explored","You've viewed 28 colleges so far","28 Colleges", true],
  ["Colleges Saved","You've saved 8 colleges in your list","8 Colleges", true],
  ["Seniors Contacted","You've connected with 5 seniors","5 Seniors", true],
  ["Predictions Generated","You've generated 7 predictions","7 Predictions", true],
  ["Final College Shortlisting","Compare and shortlist your top choices","In Progress", false],
];

const summary = [
  { name: "College Research", v: 35, c: "#6D4AFF" },
  { name: "AI Interactions", v: 20, c: "#A78BFA" },
  { name: "Senior Interactions", v: 10, c: "#22C55E" },
  { name: "Comparisons", v: 10, c: "#F59E0B" },
  { name: "Others", v: 5, c: "#94A3B8" },
];

function MyActivity() {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-start gap-3">
          <div className="size-12 rounded-2xl bg-accent text-primary grid place-items-center"><Activity className="size-5" /></div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold">My Activity</h1>
            <p className="text-muted-foreground text-sm mt-1">Track your progress, stay informed and make better decisions.</p>
          </div>
        </div>
        <button className="px-4 py-2.5 rounded-xl border border-border bg-card text-sm font-medium flex items-center gap-2">📅 1 May – 31 May 2024</button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {stats.map(s=>(
          <div key={s.l} className="bg-card rounded-2xl border border-border p-5 shadow-soft">
            <div className="flex items-center gap-3"><div className={`size-11 rounded-xl grid place-items-center ${s.c}`}><s.i className="size-5" /></div><div className="text-3xl font-bold">{s.v}</div></div>
            <div className="text-sm font-medium mt-3">{s.l}</div>
            <div className="text-xs text-success mt-1">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <section className="bg-card rounded-2xl border border-border p-6 shadow-soft">
          <h2 className="font-semibold text-lg">Your College Journey</h2>
          <p className="text-xs text-muted-foreground mt-1">See how far you've come in your college search journey.</p>
          <ol className="mt-5 relative border-l-2 border-dashed border-border ml-3 space-y-5">
            {journey.map(([t,d,meta,done],i)=>(
              <li key={t as string} className="ml-5 relative">
                <span className={`absolute -left-[31px] top-0 size-6 rounded-full grid place-items-center ${done ? "bg-success text-white" : "bg-card border-2 border-border text-muted-foreground"}`}>
                  {done ? <Check className="size-3.5" /> : <Flag className="size-3" />}
                </span>
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <div className="font-semibold text-sm">{t as string}</div>
                    <div className="text-xs text-muted-foreground">{d as string}</div>
                  </div>
                  <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">{meta as string}</span>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-card rounded-2xl border border-border p-6 shadow-soft">
          <h2 className="font-semibold text-lg">Decision Readiness</h2>
          <p className="text-xs text-muted-foreground mt-1">Your overall progress towards making the right choice.</p>
          <div className="mt-4 grid place-items-center">
            <div className="relative size-40">
              <svg viewBox="0 0 36 36" className="size-40 -rotate-90">
                <circle cx="18" cy="18" r="15" fill="none" stroke="var(--muted)" strokeWidth="3" />
                <circle cx="18" cy="18" r="15" fill="none" stroke="url(#g2)" strokeWidth="3" strokeDasharray="76 100" strokeLinecap="round" />
                <defs><linearGradient id="g2" x1="0" x2="1"><stop offset="0" stopColor="#6D4AFF" /><stop offset="1" stopColor="#A78BFA" /></linearGradient></defs>
              </svg>
              <div className="absolute inset-0 grid place-items-center text-center"><div><div className="text-3xl font-bold">76%</div><div className="text-[10px] text-muted-foreground">Research Completed</div></div></div>
            </div>
          </div>
          <ul className="mt-5 space-y-3 text-sm">
            {[["College Research",90],["Senior Guidance",60],["Comparisons Made",85],["Admission Planning",70]].map(([l,p])=>(
              <li key={l as string}>
                <div className="flex justify-between text-xs mb-1"><span>{l as string}</span><span className="font-semibold">{p}%</span></div>
                <div className="h-1.5 rounded-full bg-muted"><div className="h-full rounded-full gradient-brand" style={{width:`${p}%`}} /></div>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl p-6 gradient-brand text-white shadow-glow relative overflow-hidden">
          <div className="absolute -top-10 -right-10 size-40 rounded-full bg-white/10" />
          <h2 className="font-semibold text-lg flex items-center gap-2"><Sparkles className="size-4" /> AI Insights For You</h2>
          <p className="text-xs opacity-80 mt-1">Based on your activity this month</p>
          <ul className="mt-5 space-y-3 relative">
            {[
              { i: Code, l: "You show strong interest in", v: "CSE, AI/ML, Data Science" },
              { i: MapPin, l: "Most viewed location", v: "Tamil Nadu" },
              { i: Building2, l: "Top colleges you explored", v: "PSG Tech, SSN, VIT Vellore" },
              { i: TrendingUp, l: "Recommended next step", v: "Compare PSG Tech vs SSN College" },
            ].map(c=>(
              <li key={c.l} className="flex gap-3">
                <div className="size-9 rounded-lg bg-white/15 grid place-items-center shrink-0"><c.i className="size-4" /></div>
                <div><div className="text-xs opacity-80">{c.l}</div><div className="font-semibold text-sm">{c.v}</div></div>
              </li>
            ))}
          </ul>
          <button className="mt-5 w-full bg-white text-primary py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 relative">Explore Recommendations <ArrowRight className="size-4" /></button>
        </section>
      </div>

      <div className="grid lg:grid-cols-[1fr_400px] gap-6">
        <section className="bg-card rounded-2xl border border-border p-6 shadow-soft">
          <div className="flex items-center justify-between mb-4"><h2 className="font-semibold">Recent Activity</h2><button className="text-sm text-primary font-medium">View All Activity →</button></div>
          <ul className="divide-y divide-border">
            {activity.map(a=>(
              <li key={a.id} className="py-3 flex items-center gap-3 text-sm">
                <div className="size-9 rounded-lg bg-muted grid place-items-center text-muted-foreground"><Activity className="size-4" /></div>
                <div className="flex-1">{a.label} <span className="ml-2 text-[10px] px-2 py-0.5 rounded-md bg-accent text-primary font-medium">{a.tag}</span></div>
                <span className="text-xs text-muted-foreground">{a.time}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-card rounded-2xl border border-border p-6 shadow-soft">
          <h2 className="font-semibold">Activity Summary</h2>
          <p className="text-xs text-muted-foreground">Your activity breakdown this month</p>
          <div className="mt-4 flex items-center gap-4">
            <div className="size-32 relative shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart><Pie data={summary} dataKey="v" innerRadius={38} outerRadius={56} paddingAngle={2} strokeWidth={0}>{summary.map(s=><Cell key={s.name} fill={s.c} />)}</Pie></PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 grid place-items-center"><div className="text-center"><div className="text-xl font-bold">80</div><div className="text-[10px] text-muted-foreground">Total Activities</div></div></div>
            </div>
            <ul className="flex-1 text-xs space-y-2">
              {summary.map(s=>(
                <li key={s.name} className="flex items-center justify-between"><span className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{background:s.c}} />{s.name}</span><span className="font-semibold">{s.v}</span></li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
