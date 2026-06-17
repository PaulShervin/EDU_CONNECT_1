import { createFileRoute } from "@tanstack/react-router";
import { Plus, Check, X, Loader2 } from "lucide-react";
import { useColleges } from "@/hooks/useColleges";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";

export const Route = createFileRoute("/_app/compare")({
  head: () => ({ meta: [{ title: "Compare Colleges — Edu_Connect" }, { name: "description", content: "Side-by-side comparison of colleges across fees, placements, rankings and campus life." }] }),
  component: Compare,
});

const rows = [
  { label: "Fees (1st Year)", k: "fees" },
  { label: "Avg Package", k: "package" },
  { label: "Placement Rate", k: "placement" },
  { label: "NIRF Rank", k: "rank" },
  { label: "Type", k: "type" },
];

function Compare() {
  const { colleges, loading } = useColleges();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  const selected = colleges.slice(0, 3);
  const placementData = selected.map(c => ({ name: c.name.split(" ")[0], package: parseFloat(c.package.replace(/[^\d.]/g,"")), placement: parseInt(c.placement) }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold">Compare Colleges</h1>
        <p className="text-muted-foreground mt-1 text-sm">Side-by-side comparison to make informed decisions.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {selected.map(c => (
          <div key={c.id} className="bg-card rounded-2xl border border-border p-5 shadow-soft relative">
            <button className="absolute top-3 right-3 size-7 rounded-full hover:bg-accent grid place-items-center"><X className="size-4" /></button>
            <div className="h-24 rounded-xl gradient-brand mb-3" />
            <div className="font-semibold">{c.name}</div>
            <div className="text-xs text-muted-foreground">{c.location}</div>
            <div className="mt-3 inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-accent text-primary font-semibold">{c.match}% Match</div>
          </div>
        ))}
        <button className="rounded-2xl border-2 border-dashed border-border min-h-[200px] grid place-items-center text-muted-foreground hover:border-primary hover:text-primary transition">
          <div className="text-center"><Plus className="size-6 mx-auto" /><div className="text-sm mt-2 font-medium">Add College</div></div>
        </button>
      </div>

      <section className="bg-card rounded-2xl border border-border shadow-soft overflow-hidden">
        <div className="p-5 border-b border-border font-semibold">Key Metrics</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 text-muted-foreground">
                <th className="text-left p-4 font-medium">Metric</th>
                {selected.map(c => <th key={c.id} className="text-left p-4 font-semibold text-foreground">{c.name.split(",")[0]}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map(r=>(
                <tr key={r.k} className="border-t border-border">
                  <td className="p-4 text-muted-foreground">{r.label}</td>
                  {selected.map(c => <td key={c.id} className="p-4 font-medium">{(c as any)[r.k]}</td>)}
                </tr>
              ))}
              {["Campus Life","Hostel","Top Recruiters"].map(extra => (
                <tr key={extra} className="border-t border-border">
                  <td className="p-4 text-muted-foreground">{extra}</td>
                  {selected.map(c => (
                    <td key={c.id} className="p-4"><span className="inline-flex items-center gap-1 text-success font-medium"><Check className="size-4" /> Excellent</span></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-card rounded-2xl border border-border p-6 shadow-soft">
        <h3 className="font-semibold mb-4">Placement Comparison</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={placementData}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
              <YAxis tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)" }} />
              <Bar dataKey="package" fill="#6D4AFF" radius={[8,8,0,0]} name="Avg Package (LPA)" />
              <Bar dataKey="placement" fill="#A78BFA" radius={[8,8,0,0]} name="Placement %" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
