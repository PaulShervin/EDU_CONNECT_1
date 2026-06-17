import { createFileRoute } from "@tanstack/react-router";
import { Heart, GitCompare, Trash2, MessageSquare, Bookmark, ArrowRight, BadgeCheck, BookOpen, Loader2 } from "lucide-react";
import { StudentMascot } from "@/components/Mascots";
import { seniors } from "@/lib/mock";
import { useColleges } from "@/hooks/useColleges";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

export const Route = createFileRoute("/_app/saved")({
  head: () => ({ meta: [{ title: "Saved — Edu_Connect" }, { name: "description", content: "All the colleges, courses and seniors you've saved." }] }),
  component: Saved,
});

const tabs = [["All",17],["Colleges",8],["Courses",4],["Seniors",5]];
const pie = [{ name: "Colleges", value: 8, c: "#6D4AFF" }, { name: "Courses", value: 4, c: "#A78BFA" }, { name: "Seniors", value: 5, c: "#F59E0B" }];

function Saved() {
  const { colleges, loading } = useColleges();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-[1fr_360px] gap-6 relative">
      <div className="space-y-6">
        <div className="flex items-start gap-3">
          <div className="size-12 rounded-2xl bg-accent text-primary grid place-items-center"><Heart className="size-5" /></div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold">Saved</h1>
            <p className="text-muted-foreground text-sm mt-1">All the colleges, courses & seniors you've saved.</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {tabs.map(([l,n],i)=>(
            <button key={l} className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition ${i===0 ? "gradient-brand text-white shadow-glow" : "bg-card border border-border hover:bg-accent"}`}>
              {l} <span className={`text-xs px-2 py-0.5 rounded-full ${i===0 ? "bg-white/20" : "bg-muted"}`}>{n}</span>
            </button>
          ))}
        </div>

        <section className="bg-card rounded-2xl border border-border p-5 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Saved Colleges</h2>
            <button className="text-sm text-primary font-medium">View All</button>
          </div>
          <div className="space-y-3">
            {colleges.slice(0,3).map((c,i)=>{
              const priority = i===0 ? "Dream" : "High";
              const chance = ["92% High","78% Moderate","45% Moderate"][i];
              return (
                <div key={c.id} className="grid grid-cols-[auto_1fr_auto_auto_auto_auto] items-center gap-4 p-3 rounded-xl border border-border">
                  <div className="size-12 rounded-xl gradient-brand grid place-items-center text-white text-xs font-bold">{c.name.split(" ").slice(0,2).map(w=>w[0]).join("")}</div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 font-semibold text-sm"><span className="truncate">{c.name}</span> <BadgeCheck className="size-3.5 text-primary shrink-0" /></div>
                    <div className="text-xs text-muted-foreground">{c.location}</div>
                  </div>
                  <Cell2 l="Your Priority" v={priority} c="text-primary" />
                  <Cell2 l="Est. Fees / Year" v={c.fees} />
                  <Cell2 l="Your Chance" v={chance} c={i===2 ? "text-warning" : "text-success"} />
                  <div className="flex gap-2">
                    <button className="size-9 rounded-lg border border-border grid place-items-center hover:bg-accent"><GitCompare className="size-4" /></button>
                    <button className="size-9 rounded-lg border border-border grid place-items-center hover:bg-accent text-destructive"><Trash2 className="size-4" /></button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-card rounded-2xl border border-border p-5 shadow-soft">
          <div className="flex items-center justify-between mb-4"><h2 className="font-semibold">Saved Courses</h2><button className="text-sm text-primary font-medium">View All</button></div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {["Computer Science Engineering","Artificial Intelligence & Data Science","Electronics & Communication","Information Technology"].map(c=>(
              <div key={c} className="rounded-xl border border-border p-4">
                <div className="flex items-start justify-between"><div className="size-10 rounded-lg bg-accent text-primary grid place-items-center"><BookOpen className="size-5" /></div><Bookmark className="size-4 fill-primary text-primary" /></div>
                <div className="font-semibold text-sm mt-3 leading-snug">{c}</div>
                <div className="text-xs text-muted-foreground mt-1">B.E / B.Tech</div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-card rounded-2xl border border-border p-5 shadow-soft">
          <div className="flex items-center justify-between mb-4"><h2 className="font-semibold">Saved Seniors</h2><button className="text-sm text-primary font-medium">View All</button></div>
          <div className="grid sm:grid-cols-3 gap-3">
            {seniors.slice(0,3).map(s=>(
              <div key={s.id} className="rounded-xl border border-border p-4">
                <div className="flex items-center gap-3">
                  <div className="size-12 rounded-full gradient-brand grid place-items-center text-white font-semibold">{s.name[0]}</div>
                  <div className="min-w-0">
                    <div className="font-semibold text-sm flex items-center gap-1">{s.name} <BadgeCheck className="size-3.5 text-primary" /></div>
                    <div className="text-xs text-muted-foreground truncate">{s.college}</div>
                    <div className="text-xs text-muted-foreground">{s.branch} · {s.year}</div>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <button className="flex-1 px-3 py-1.5 rounded-lg border border-border text-xs font-medium flex items-center justify-center gap-1"><MessageSquare className="size-3.5" /> Chat</button>
                  <button className="size-8 rounded-lg border border-border grid place-items-center"><Bookmark className="size-3.5 fill-primary text-primary" /></button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <aside className="space-y-5">
        <div className="relative h-72 hidden lg:block">
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-10 right-4 size-56 rounded-full bg-accent/60 blur-2xl" />
          </div>
          <StudentMascot size={300} className="mx-auto" />
        </div>
        <div className="bg-card rounded-2xl border border-border p-5 shadow-soft">
          <div className="text-sm italic">"Great choices today, better future tomorrow! 🚀"</div>
        </div>
        <div className="bg-card rounded-2xl border border-border p-5 shadow-soft">
          <h3 className="font-semibold mb-3">Your Saved Summary</h3>
          <div className="flex items-center gap-4">
            <div className="size-28 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pie} dataKey="value" innerRadius={32} outerRadius={50} paddingAngle={3} strokeWidth={0}>
                    {pie.map(p => <Cell key={p.name} fill={p.c} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 grid place-items-center"><div className="text-center"><div className="text-xl font-bold">17</div><div className="text-[10px] text-muted-foreground">Total Saved</div></div></div>
            </div>
            <ul className="flex-1 text-sm space-y-2">
              {pie.map(p=>(
                <li key={p.name} className="flex items-center justify-between"><span className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{background:p.c}} />{p.name}</span><span className="font-semibold">{p.value}</span></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="rounded-2xl p-5 gradient-brand text-white shadow-glow">
          <h3 className="font-semibold text-lg">Keep your list updated!</h3>
          <p className="text-sm opacity-90 mt-1 leading-relaxed">Compare, analyze and shortlist the best for your future.</p>
          <button className="mt-4 bg-white text-primary px-4 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-2">Go to Compare Colleges <ArrowRight className="size-4" /></button>
        </div>
      </aside>
    </div>
  );
}

function Cell2({ l, v, c = "text-foreground" }: any) {
  return <div className="text-xs"><div className="text-muted-foreground">{l}</div><div className={`font-semibold ${c}`}>{v}</div></div>;
}
