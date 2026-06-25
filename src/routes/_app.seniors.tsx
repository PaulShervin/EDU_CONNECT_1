import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown, MessageSquare, Filter, Zap, Star, BadgeCheck, Sparkles } from "lucide-react";
import { seniors } from "@/lib/mock";

export const Route = createFileRoute("/_app/seniors")({
  head: () => ({ meta: [{ title: "Talk to Seniors — Edu_Connect" }, { name: "description", content: "Connect with verified college seniors for real campus insights." }] }),
  component: Seniors,
});

function Seniors() {
  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <div className="size-12 rounded-2xl bg-accent text-primary grid place-items-center"><MessageSquare className="size-5" /></div>
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold">Talk to Seniors</h1>
          <p className="text-muted-foreground text-sm mt-1">Connect with current college students and get real insights about campus life.</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 bg-card p-3 rounded-2xl border border-border shadow-soft">
        {["PSG College of Technology","CSE","All Years","Hosteller","More Filters"].map(f=>(
          <button key={f} className="px-3 py-2 rounded-xl border border-border text-sm hover:bg-accent flex items-center gap-1.5">{f} <ChevronDown className="size-3.5" /></button>
        ))}
        <button className="ml-auto text-sm text-primary font-medium px-2">Clear All</button>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-accent bg-accent/40 p-3 text-sm">
        <BadgeCheck className="size-5 text-primary" />
        <span className="flex-1">These are current students verified by their college email.</span>
        <button className="text-primary font-medium text-xs">How it works?</button>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-semibold">{seniors.length} Seniors found</h2>
            <div className="text-sm flex items-center gap-2">Sort by: <button className="px-3 py-1.5 rounded-lg border border-border flex items-center gap-1">Most Helpful <ChevronDown className="size-3.5" /></button></div>
          </div>

          {seniors.map(s=>(
            <div key={s.id} className="bg-card rounded-2xl border border-border p-5 shadow-soft hover:border-primary/30 transition">
              <div className="flex gap-4">
                <div className="size-16 rounded-full gradient-brand grid place-items-center text-white font-semibold text-lg shrink-0">{s.name[0]}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="font-semibold">{s.name}</div>
                    <BadgeCheck className="size-4 text-primary" />
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ml-auto ${s.status === "Online" ? "bg-success/15 text-success" : "bg-warning/15 text-warning"}`}>● {s.status}</span>
                  </div>
                  <div className="text-sm text-muted-foreground">{s.college}</div>
                  <div className="text-xs text-muted-foreground">{s.branch} · {s.year}</div>
                  <div className="flex gap-1.5 mt-2 text-[10px]">
                    <span className="px-2 py-0.5 rounded-md bg-muted">{s.hostel}</span>
                    <span className="px-2 py-0.5 rounded-md bg-success/15 text-success">✓ Verified Student</span>
                  </div>
                  <div className="mt-4 grid md:grid-cols-3 gap-4">
                    <div className="md:col-span-1">
                      <div className="text-xs font-medium text-muted-foreground mb-1.5">Can help you with</div>
                      <div className="flex gap-1.5 flex-wrap">
                        {s.topics.slice(0,5).map(t=><span key={t} className="text-[10px] px-2 py-0.5 rounded-md bg-accent text-primary font-medium">{t}</span>)}
                      </div>
                    </div>
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-1.5"><Zap className="size-3.5 text-amber-500" /> <span className="font-semibold">{s.response}</span> <span className="text-muted-foreground">Avg. response</span></div>
                      <div className="flex items-center gap-1.5"><Star className="size-3.5 text-amber-500 fill-amber-500" /> <span className="font-semibold">{s.rating}</span> <span className="text-muted-foreground">({s.reviews}) Rating</span></div>
                      <div className="flex items-center gap-1.5"><MessageSquare className="size-3.5 text-muted-foreground" /> <span className="font-semibold">{s.answered}</span> <span className="text-muted-foreground">answered</span></div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button className="px-4 py-2 rounded-xl border border-primary text-primary text-sm font-medium hover:bg-accent transition flex items-center justify-center gap-2"><MessageSquare className="size-4" /> Chat Now</button>
                      <Link to={`/seniors/${s.id}`} className="text-xs text-primary font-medium text-center hover:underline">View Profile</Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="space-y-4">
          <div className="bg-card rounded-2xl p-5 border border-border shadow-soft">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">Refine Your Search</h3>
              <button className="text-xs text-primary">Reset</button>
            </div>
            <div className="space-y-3">
              {["College","Branch"].map(l=>(
                <div key={l}>
                  <div className="text-xs font-medium mb-1.5">{l}</div>
                  <button className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-border text-sm">{l === "College" ? "PSG College of Technology" : "CSE"} <ChevronDown className="size-3.5" /></button>
                </div>
              ))}
              <div>
                <div className="text-xs font-medium mb-1.5">Year</div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {["1st Year","2nd Year","3rd Year","4th Year","Any Year"].map(y=>(
                    <label key={y} className="flex items-center gap-2"><input type="checkbox" className="accent-violet-600" /> {y}</label>
                  ))}
                </div>
              </div>
            </div>
            <button className="mt-4 w-full py-2.5 rounded-xl gradient-brand text-white text-sm font-medium shadow-glow">Apply Filters</button>
          </div>

          <div className="rounded-2xl p-5 gradient-brand text-white shadow-glow relative overflow-hidden">
            <h3 className="font-semibold text-lg flex items-center gap-2">Got a question? <Sparkles className="size-4" /></h3>
            <p className="text-sm opacity-90 mt-1">Ask anything to our verified seniors and get real answers.</p>
            <button className="mt-4 bg-white text-primary px-4 py-2 rounded-xl text-sm font-medium">Ask a Question</button>
          </div>
        </aside>
      </div>
    </div>
  );
}
