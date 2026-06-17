import { createFileRoute } from "@tanstack/react-router";
import { Star, ThumbsUp, BadgeCheck, Loader2 } from "lucide-react";
import { useColleges } from "@/hooks/useColleges";

export const Route = createFileRoute("/_app/reviews")({
  head: () => ({ meta: [{ title: "Reviews — Edu_Connect" }, { name: "description", content: "Honest reviews from real students at top colleges." }] }),
  component: Reviews,
});

const reviews = [
  { name: "Rohit K.", college: "PSG College of Technology", branch: "CSE", year: "4th Year", rating: 4.8, body: "Strong placements, vibrant campus and supportive faculty. Hostel life is amazing — would recommend for any CSE aspirant.", likes: 128 },
  { name: "Priya N.", college: "SSN College of Engineering", branch: "CSE", year: "3rd Year", rating: 4.6, body: "Great academics and active coding culture. Internship opportunities are solid if you stay consistent in the first two years.", likes: 96 },
  { name: "Vignesh S.", college: "VIT Vellore", branch: "IT", year: "4th Year", rating: 4.5, body: "Massive campus, lots of clubs and fests. Placements are good for top branches but be ready to grind for the best roles.", likes: 84 },
];

function Reviews() {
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
      <div className="flex items-start gap-3">
        <div className="size-12 rounded-2xl bg-accent text-primary grid place-items-center"><Star className="size-5" /></div>
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold">Reviews</h1>
          <p className="text-muted-foreground text-sm mt-1">Honest reviews from real students at top colleges.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {colleges.slice(0,4).map(c=>(
          <div key={c.id} className="bg-card rounded-2xl border border-border p-4 shadow-soft">
            <div className="h-20 rounded-lg gradient-brand mb-3" />
            <div className="font-semibold text-sm">{c.name}</div>
            <div className="flex items-center gap-1 mt-1 text-xs"><Star className="size-3.5 text-amber-500 fill-amber-500" /><span className="font-semibold">{c.rating}</span><span className="text-muted-foreground">(248 reviews)</span></div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {reviews.map((r,i)=>(
          <div key={i} className="bg-card rounded-2xl border border-border p-5 shadow-soft">
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-full gradient-brand grid place-items-center text-white font-semibold">{r.name[0]}</div>
              <div className="flex-1">
                <div className="flex items-center gap-1 font-semibold">{r.name} <BadgeCheck className="size-4 text-primary" /></div>
                <div className="text-xs text-muted-foreground">{r.college} · {r.branch} · {r.year}</div>
              </div>
              <div className="flex items-center gap-1 text-sm font-semibold"><Star className="size-4 text-amber-500 fill-amber-500" /> {r.rating}</div>
            </div>
            <p className="text-sm mt-3 leading-relaxed text-foreground/90">{r.body}</p>
            <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
              <button className="flex items-center gap-1 hover:text-primary"><ThumbsUp className="size-3.5" /> Helpful ({r.likes})</button>
              <button className="hover:text-primary">Reply</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
