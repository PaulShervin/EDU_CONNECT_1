import { createFileRoute } from "@tanstack/react-router";
import { Target, ChevronDown, TrendingUp, Shield, Sparkles, Loader2 } from "lucide-react";
import { useColleges } from "@/hooks/useColleges";

export const Route = createFileRoute("/_app/predictor")({
  head: () => ({ meta: [{ title: "Admission Predictor — Edu_Connect" }, { name: "description", content: "Predict your admission chances based on rank, category and preferences." }] }),
  component: Predictor,
});

function Predictor() {
  const { colleges, loading } = useColleges();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="size-12 rounded-2xl bg-accent text-primary grid place-items-center"><Target className="size-5" /></div>
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold">Admission Predictor</h1>
          <p className="text-muted-foreground text-sm">Get a personalized list of colleges you can target.</p>
        </div>
      </div>

      <section className="bg-card rounded-2xl border border-border p-6 shadow-soft">
        <h2 className="font-semibold mb-4">Your Details</h2>
        <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { l: "State", v: "Tamil Nadu" },
            { l: "Exam", v: "JEE Main 2024" },
            { l: "Rank", v: "12,540" },
            { l: "Category", v: "General" },
            { l: "Branch", v: "CSE" },
          ].map(f=>(
            <div key={f.l}>
              <div className="text-xs font-medium mb-1.5 text-muted-foreground">{f.l}</div>
              <button className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl border border-border text-sm bg-background hover:bg-accent">{f.v} <ChevronDown className="size-3.5" /></button>
            </div>
          ))}
        </div>
        <button className="mt-4 px-5 py-2.5 rounded-xl gradient-brand text-white text-sm font-medium shadow-glow inline-flex items-center gap-2"><Sparkles className="size-4" /> Predict Now</button>
      </section>

      <div className="grid lg:grid-cols-3 gap-6">
        <Bucket title="Dream Colleges" desc="A stretch — apply if you're aiming high" icon={Sparkles} c="from-violet-500 to-purple-500" chance="35-45%" list={colleges.slice(4,6)} />
        <Bucket title="Target Colleges" desc="Strong match for your profile" icon={TrendingUp} c="from-sky-500 to-blue-500" chance="60-75%" list={colleges.slice(0,2)} />
        <Bucket title="Safe Colleges" desc="High probability of admission" icon={Shield} c="from-emerald-500 to-green-500" chance="85-95%" list={colleges.slice(2,4)} />
      </div>
    </div>
  );
}

function Bucket({ title, desc, icon: Icon, c, chance, list }: any) {
  return (
    <section className="bg-card rounded-2xl border border-border p-5 shadow-soft">
      <div className="flex items-start gap-3 mb-4">
        <div className={`size-11 rounded-xl bg-gradient-to-br ${c} text-white grid place-items-center`}><Icon className="size-5" /></div>
        <div className="flex-1">
          <h3 className="font-semibold">{title}</h3>
          <p className="text-xs text-muted-foreground">{desc}</p>
        </div>
        <span className="text-[10px] font-semibold px-2 py-1 rounded-md bg-muted">{chance}</span>
      </div>
      <div className="space-y-3">
        {list.map((col: any) => (
          <div key={col.id} className="rounded-xl border border-border p-3">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-lg gradient-brand shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate">{col.name}</div>
                <div className="text-xs text-muted-foreground">{col.location}</div>
              </div>
            </div>
            <div className="grid grid-cols-3 mt-3 gap-2 text-[11px]">
              <Mini l="Cutoff" v={col.rank} />
              <Mini l="Fees" v={col.fees} />
              <Mini l="Package" v={col.package} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
function Mini({ l, v }: any) { return <div><div className="text-muted-foreground">{l}</div><div className="font-semibold">{v}</div></div>; }
