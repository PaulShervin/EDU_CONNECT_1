import { createFileRoute } from "@tanstack/react-router";
import { BadgeCheck, MapPin, BookOpen, Wallet, GraduationCap, Sparkles, Target, Activity, Star, MessageSquare, Heart, Settings, Loader2 } from "lucide-react";
import { seniors, activity } from "@/lib/mock";
import { useColleges } from "@/hooks/useColleges";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/_app/profile")({
  head: () => ({ meta: [{ title: "Profile — Edu_Connect" }, { name: "description", content: "Your student identity, AI profile and college journey at a glance." }] }),
  component: Profile,
});

function Profile() {
  const { userData } = useAuth();
  const { colleges, loading: collegesLoading } = useColleges();

  const userInitial = userData?.fullName ? userData.fullName[0].toUpperCase() : "A";
  const userFullName = userData?.fullName || "Aspirant";
  const userGrade = userData?.grade || "Class 12";
  const userTargetYear = userData?.targetYear || "2026";
  const userLocation = userData?.location || "Not specified";
  const userSchool = userData?.school || "Not specified";

  const tags = [
    ...(userData?.interests || []).slice(0, 3).map((t: string) => `#${t.replace(/\s+/g, "")}`),
    userData?.location ? `#${userData.location.replace(/\s+/g, "")}` : "",
    userData?.school ? `#${userData.school.replace(/\s+/g, "")}` : "",
  ].filter(Boolean);

  const interestedIn = userData?.interests && userData.interests.length > 0 
    ? userData.interests.join(", ") 
    : "No interests selected";
    
  const preferredLocation = userData?.preferredLocation && userData.preferredLocation.length > 0
    ? userData.preferredLocation.join(", ")
    : "Any";

  const budget = userData?.budgetRange && userData.budgetRange.length > 0
    ? userData.budgetRange.join(", ")
    : "No preference";

  const stream = (userData?.interests || []).includes("Engineering")
    ? "Engineering"
    : (userData?.interests || []).includes("Medical")
      ? "Medical"
      : "Science / General";
  
  const branchFocus = (userData?.interests || [])
    .filter((i: string) => i !== "Engineering" && i !== "Medical")
    .slice(0, 2)
    .join(" / ") || "Not specified";

  const preferenceSnapshot = [
    ["Stream", stream],
    ["Branch Focus", branchFocus],
    ["College Type", userData?.collegeType || "Govt / Private / Both"],
    ["School / Coaching", userSchool],
    ["Location", userLocation],
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-3xl overflow-hidden border border-border shadow-soft">
        <div className="h-40 gradient-brand relative">
          <div className="absolute inset-0 opacity-30" style={{backgroundImage:"radial-gradient(circle at 20% 20%, white 1px, transparent 1px), radial-gradient(circle at 80% 70%, white 1px, transparent 1px)", backgroundSize:"40px 40px"}} />
        </div>
        <div className="bg-card px-6 lg:px-8 pb-6 -mt-12 relative">
          <div className="flex flex-wrap items-end gap-5">
            <div className="size-28 rounded-3xl gradient-brand border-4 border-card grid place-items-center text-white text-4xl font-bold shadow-glow">{userInitial}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mt-3"><h1 className="text-2xl font-bold">{userFullName}</h1><BadgeCheck className="size-5 text-primary" /></div>
              <p className="text-muted-foreground text-sm">Aspirant · {userGrade} · Target Year {userTargetYear}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {tags.map(t=>(
                  <span key={t} className="text-xs px-2.5 py-1 rounded-full bg-accent text-primary font-medium">{t}</span>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-2 rounded-xl border border-border text-sm font-medium flex items-center gap-2 hover:bg-accent"><Settings className="size-4" /> Edit Profile</button>
              <button className="px-4 py-2 rounded-xl gradient-brand text-white text-sm font-medium shadow-glow">Share Profile</button>
            </div>
          </div>
        </div>
      </section>

      <div className="grid lg:grid-cols-3 gap-6">
        <section className="bg-card rounded-2xl border border-border p-6 shadow-soft lg:col-span-1">
          <h2 className="font-semibold text-lg flex items-center gap-2"><Sparkles className="size-4 text-primary" /> College Readiness Score</h2>
          <div className="mt-5 grid place-items-center">
            <div className="relative size-44">
              <svg viewBox="0 0 36 36" className="size-44 -rotate-90">
                <circle cx="18" cy="18" r="15" fill="none" stroke="var(--muted)" strokeWidth="3" />
                <circle cx="18" cy="18" r="15" fill="none" stroke="url(#pg)" strokeWidth="3" strokeDasharray="82 100" strokeLinecap="round" />
                <defs><linearGradient id="pg" x1="0" x2="1"><stop offset="0" stopColor="#6D4AFF" /><stop offset="1" stopColor="#A78BFA" /></linearGradient></defs>
              </svg>
              <div className="absolute inset-0 grid place-items-center text-center"><div><div className="text-4xl font-bold">82</div><div className="text-xs text-muted-foreground">out of 100</div></div></div>
            </div>
          </div>
          <p className="text-center text-sm text-muted-foreground mt-3">You're <span className="font-semibold text-foreground">ahead of 73%</span> of aspirants this season ✨</p>
        </section>

        <section className="bg-card rounded-2xl border border-border p-6 shadow-soft lg:col-span-2">
          <h2 className="font-semibold text-lg flex items-center gap-2"><Sparkles className="size-4 text-primary" /> AI Student Profile</h2>
          <p className="text-sm text-muted-foreground mt-1">Your interests, preferences and persona — distilled.</p>
          <div className="mt-4 grid sm:grid-cols-2 gap-3">
            {[
              { i: BookOpen, l: "Interested In", v: interestedIn },
              { i: MapPin, l: "Preferred Location", v: preferredLocation },
              { i: GraduationCap, l: "Target Exam / Year", v: `${userGrade} (${userTargetYear})` },
              { i: Wallet, l: "Budget", v: budget },
            ].map(c=>(
              <div key={c.l} className="flex gap-3 rounded-xl border border-border p-4">
                <div className="size-10 rounded-lg bg-accent text-primary grid place-items-center shrink-0"><c.i className="size-4" /></div>
                <div><div className="text-xs text-muted-foreground">{c.l}</div><div className="font-semibold text-sm mt-0.5">{c.v}</div></div>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-xl bg-accent/40 border border-accent p-4 text-sm">
            <span className="font-semibold">AI Summary:</span> {userFullName} is a {stream}-focused aspirant from {userLocation} currently targetting admission in {userTargetYear}. Preference is {userData?.collegeType || "Govt / Private"} colleges with budget {budget}.
          </div>
        </section>

        <section className="bg-card rounded-2xl border border-border p-6 shadow-soft lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-lg flex items-center gap-2"><Target className="size-4 text-primary" /> Dream College Tracker</h2>
            <button className="text-sm text-primary font-medium">Manage</button>
          </div>
          <div className="space-y-3">
            {colleges.slice(0,3).map((c,i)=>(
              <div key={c.id} className="flex items-center gap-4">
                <div className="size-10 rounded-lg gradient-brand grid place-items-center text-white text-xs font-bold">{i+1}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between text-sm"><span className="font-medium truncate">{c.name}</span><span className="font-semibold">{c.match}%</span></div>
                  <div className="h-1.5 rounded-full bg-muted mt-1.5"><div className="h-full rounded-full gradient-brand" style={{width:`${c.match}%`}} /></div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-card rounded-2xl border border-border p-6 shadow-soft">
          <div className="flex items-center justify-between mb-4"><h2 className="font-semibold flex items-center gap-2"><MessageSquare className="size-4 text-primary" /> Connected Seniors</h2><span className="text-xs text-muted-foreground">{seniors.length} total</span></div>
          <ul className="space-y-3">
            {seniors.slice(0,3).map(s=>(
              <li key={s.id} className="flex items-center gap-3">
                <div className="size-10 rounded-full gradient-brand grid place-items-center text-white font-semibold text-sm">{s.name[0]}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm flex items-center gap-1">{s.name} <BadgeCheck className="size-3.5 text-primary" /></div>
                  <div className="text-xs text-muted-foreground truncate">{s.college} · {s.year}</div>
                </div>
                <Star className="size-4 text-amber-500 fill-amber-500" />
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-card rounded-2xl border border-border p-6 shadow-soft lg:col-span-2">
          <h2 className="font-semibold mb-4 flex items-center gap-2"><Heart className="size-4 text-primary" /> Top College Matches</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            {colleges.slice(0,3).map(c=>(
              <div key={c.id} className="rounded-xl border border-border p-4">
                <div className="h-20 rounded-lg gradient-brand mb-3" />
                <div className="font-semibold text-sm">{c.name}</div>
                <div className="text-xs text-muted-foreground">{c.location}</div>
                <div className="mt-2 text-xs font-semibold text-primary">{c.match}% match</div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-card rounded-2xl border border-border p-6 shadow-soft">
          <h2 className="font-semibold mb-4 flex items-center gap-2"><Sparkles className="size-4 text-primary" /> Preference Snapshot</h2>
          <ul className="space-y-3 text-sm">
            {preferenceSnapshot.map(([k,v])=>(
              <li key={k} className="flex justify-between border-b border-border pb-2 last:border-0 last:pb-0"><span className="text-muted-foreground">{k}</span><span className="font-medium">{v}</span></li>
            ))}
          </ul>
        </section>

        <section className="bg-card rounded-2xl border border-border p-6 shadow-soft lg:col-span-3">
          <div className="flex items-center justify-between mb-4"><h2 className="font-semibold flex items-center gap-2"><Activity className="size-4 text-primary" /> Recent Activity</h2><button className="text-sm text-primary">View All</button></div>
          <ul className="divide-y divide-border">
            {activity.map(a=>(
              <li key={a.id} className="py-3 flex items-center gap-3 text-sm">
                <div className="size-9 rounded-lg bg-muted grid place-items-center"><Activity className="size-4 text-muted-foreground" /></div>
                <div className="flex-1">{a.label}</div>
                <span className="text-xs px-2 py-0.5 rounded-md bg-accent text-primary font-medium">{a.tag}</span>
                <span className="text-xs text-muted-foreground">{a.time}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

