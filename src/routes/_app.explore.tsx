import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Bookmark, Filter, ChevronDown, Heart, Sparkles, Star, TrendingUp, IndianRupee, Users, Loader2 } from "lucide-react";
import { RobotMascot } from "@/components/Mascots";
import { useColleges } from "@/hooks/useColleges";

export const Route = createFileRoute("/_app/explore")({
  head: () => ({ meta: [{ title: "Explore Colleges — Edu_Connect" }, { name: "description", content: "Discover and shortlist the best colleges that match your goals." }] }),
  component: Explore,
});

const tabs = [
  { l: "All Colleges", v: "5,210", icon: null },
  { l: "Top Rated", v: "4.5+ Ratings", icon: Star, c: "text-amber-500" },
  { l: "High Placement", v: "90%+", icon: TrendingUp, c: "text-emerald-500" },
  { l: "Low Fees", v: "Under ₹2 Lakhs", icon: IndianRupee, c: "text-violet-500" },
  { l: "Counselling", v: "Accepting Now", icon: Users, c: "text-sky-500" },
];

function Explore() {
  const { colleges, loading } = useColleges();
  const [activeTab, setActiveTab] = useState("All Colleges");
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);

  const filteredColleges = useMemo(() => {
    let result = colleges;

    // Apply Tab Filters
    if (activeTab === "Top Rated") {
      result = result.filter(c => c.rating >= 4.5);
    } else if (activeTab === "High Placement") {
      result = result.filter(c => parseInt(c.placement.replace(/[^0-9]/g, '')) >= 90);
    } else if (activeTab === "Low Fees") {
      result = result.filter(c => {
         const feeNum = parseInt(c.fees.replace(/[^0-9]/g, ''));
         return feeNum <= 200000;
      });
    }

    // Apply College Type Filter
    if (selectedTypes.length > 0) {
      result = result.filter(c => 
        selectedTypes.some(t => c.type === t || c.tags?.includes(t))
      );
    }

    return result;
  }, [colleges, activeTab, selectedTypes]);

  const toggleType = (type: string) => {
    setSelectedTypes(prev => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold">Explore Colleges</h1>
          <p className="text-muted-foreground mt-1 text-sm">Discover and shortlist the best colleges that match your goals.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-card text-sm font-medium hover:bg-accent">
          <Bookmark className="size-4" /> Save Search
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 bg-card rounded-2xl p-3 border border-border shadow-soft">
        <button className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border bg-accent text-sm font-medium">
          <Filter className="size-4" /> Filters <span className="size-5 grid place-items-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold">2</span>
        </button>
        {["Tamil Nadu","B.Tech","CSE","Fees: Any","Ranking","More Filters"].map(f=>(
          <button key={f} className="px-3 py-2 rounded-xl border border-border text-sm hover:bg-accent flex items-center gap-1.5">{f} <ChevronDown className="size-3.5" /></button>
        ))}
        <button 
          onClick={() => { setActiveTab("All Colleges"); setSelectedTypes([]); }}
          className="ml-auto text-sm text-primary font-medium px-2"
        >
          Clear All
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {tabs.map((t,i)=>(
          <button 
            key={t.l} 
            onClick={() => setActiveTab(t.l)}
            className={`rounded-2xl p-3 border text-left transition ${activeTab === t.l ? "border-primary bg-accent/40" : "border-border bg-card hover:border-primary/30"}`}
          >
            <div className="flex items-center gap-2">
              {t.icon && <t.icon className={`size-4 ${t.c}`} />}
              <span className="font-semibold text-sm">{t.l}</span>
            </div>
            <div className="text-xs text-muted-foreground mt-1">{t.v}</div>
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">{filteredColleges.length.toLocaleString()} Colleges Found</h2>
            <div className="text-sm flex items-center gap-2">Sort by: <button className="px-3 py-1.5 rounded-lg border border-border flex items-center gap-1">Relevance <ChevronDown className="size-3.5" /></button></div>
          </div>

          <div className="space-y-3">
            {filteredColleges.map(c => (
              <div key={c.id} className="bg-card rounded-2xl border border-border p-4 shadow-soft hover:border-primary/30 transition">
                <div className="flex gap-4">
                  <div className="size-32 rounded-xl gradient-brand shrink-0 relative">
                    <div className="absolute bottom-2 left-2 text-[11px] font-semibold bg-white/95 text-foreground px-2 py-0.5 rounded flex items-center gap-1">
                      <Star className="size-3 text-amber-500 fill-amber-500" /> {c.rating}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-lg">{c.name}</h3>
                          {c.match >= 85 && <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-accent text-primary">Top Match</span>}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">📍 {c.location}</div>
                        <div className="flex gap-2 mt-2">
                          {c.tags.map(t=><span key={t} className="text-[10px] px-2 py-0.5 rounded-md bg-muted text-muted-foreground">{t}</span>)}
                        </div>
                      </div>
                      <button className="size-9 rounded-full border border-border grid place-items-center hover:bg-accent shrink-0"><Heart className="size-4" /></button>
                    </div>
                    <div className="grid grid-cols-4 gap-4 mt-4 text-xs">
                      <Stat label="Avg Package" value={c.package} />
                      <Stat label="Placement" value={c.placement} />
                      <Stat label="Fees (1st Year)" value={c.fees} />
                      <Stat label="NIRF Rank" value={c.rank} />
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 justify-between shrink-0">
                    <button className="px-4 py-2 rounded-xl border border-primary text-primary text-sm font-medium hover:bg-accent transition">View Details</button>
                    <button className="text-xs text-muted-foreground flex items-center gap-1 justify-center hover:text-foreground"><Bookmark className="size-3.5" /> Add to Compare</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="bg-card rounded-2xl p-5 border border-border shadow-soft">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Narrow Your Search</h3>
              <button onClick={() => setSelectedTypes([])} className="text-xs text-primary">Reset</button>
            </div>
            <div>
              <div className="text-sm font-medium mb-2">Fee Range (per year)</div>
              <div className="h-1.5 rounded-full bg-muted relative">
                <div className="absolute left-0 right-0 h-1.5 rounded-full gradient-brand" />
                <div className="absolute -top-1.5 left-0 size-4 rounded-full bg-white border-2 border-primary" />
                <div className="absolute -top-1.5 right-0 size-4 rounded-full bg-white border-2 border-primary" />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground mt-2"><span>₹0</span><span>₹5,00,000+</span></div>
            </div>
            <div className="mt-5">
              <div className="text-sm font-medium mb-3">College Type</div>
              <div className="space-y-2">
                {[["Government","950"],["Government Aided","1,250"],["Private","2,810"],["Deemed University","200"]].map(([t,n])=>(
                  <label key={t as string} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={selectedTypes.includes(t as string)}
                      onChange={() => toggleType(t as string)}
                      className="size-4 rounded border-border accent-violet-600 cursor-pointer" 
                    />
                    <span className="flex-1">{t}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-card rounded-2xl p-5 border border-border shadow-soft">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">Popular Courses</h3>
              <button className="text-xs text-primary">View All</button>
            </div>
            <ul className="text-sm space-y-2">
              {[["Computer Science Engineering","2,431"],["Electronics & Communication","1,245"],["Mechanical Engineering","1,102"],["Information Technology","876"],["Artificial Intelligence & DS","623"]].map(([t,n])=>(
                <li key={t as string} className="flex justify-between"><span>{t}</span><span className="text-xs text-muted-foreground">({n})</span></li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl p-5 gradient-brand text-white relative overflow-hidden shadow-glow">
            <span className="absolute top-3 right-3 text-[10px] font-semibold px-2 py-0.5 rounded bg-white/20">Beta</span>
            <h3 className="font-semibold text-lg pr-12">Let AI Find Best Colleges for You</h3>
            <p className="text-sm opacity-90 mt-2 leading-relaxed">Tell us your preferences and AI will recommend the best matches.</p>
            <div className="mt-4 flex items-center justify-between">
              <button className="bg-white text-primary px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-1"><Sparkles className="size-4" /> Try AI Search</button>
              <RobotMascot size={64} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-muted-foreground">{label}</div>
      <div className="font-bold text-sm mt-0.5">{value}</div>
    </div>
  );
}
