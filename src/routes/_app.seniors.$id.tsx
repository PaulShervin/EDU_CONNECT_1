import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  BadgeCheck, Star, MessageSquare, Zap, ArrowLeft, Clock,
  MapPin, Users, ThumbsUp, Share2, BookOpen, Award, X,
  Send, ChevronRight, CheckCircle2, Flame, Heart, Eye,
  Loader2, AlertCircle,
} from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { doc, updateDoc, increment as firestoreIncrement } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { fetchSeniorProfile, ensureSeniorProfileSynced } from "@/hooks/useSeniors";
import { useAuth } from "@/hooks/useAuth";
import type { SeniorProfile } from "@/types/senior";
import { FirstMessageModal } from "@/components/FirstMessageModal";

export const Route = createFileRoute("/_app/seniors/$id")({
  head: ({ params }) => ({
    meta: [
      { title: "Senior Profile — Edu_Connect" },
      { name: "description", content: `Connect with a verified college senior on Edu_Connect.` },
    ],
  }),
  component: SeniorProfilePage,
});

type Tab = "about" | "reviews" | "topics";

// ── Helpers ────────────────────────────────────────────────────────────────
function avg(n: number, total: number) {
  return total > 0 ? (n / total).toFixed(1) : "—";
}

function SeniorProfilePage() {
  const { id } = Route.useParams();
  const { user } = useAuth();

  const [senior, setSenior] = useState<SeniorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [activeTab, setActiveTab] = useState<Tab>("about");
  const [chatOpen, setChatOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [liked, setLiked] = useState(false);
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [hoverStar, setHoverStar] = useState(0);

  // Fetch from Firestore
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    (async () => {
      // Try to ensure profile exists if senior hasn't synced yet
      await ensureSeniorProfileSynced(id);
      const profile = await fetchSeniorProfile(id);
      if (cancelled) return;
      if (!profile) {
        setNotFound(true);
      } else {
        setSenior(profile);

        // Increment profile views (don't count own views)
        if (user?.uid && user.uid !== id) {
          try {
            await updateDoc(doc(db, "seniorProfiles", id), {
              profileViews: firestoreIncrement(1),
            });
          } catch { /* non-critical */ }
        }
      }
      setLoading(false);
    })();

    return () => { cancelled = true; };
  }, [id, user?.uid]);

  const handleChatClick = () => {
    if (user?.uid === senior?.uid) {
      toast.error("You cannot chat with yourself! 😅");
      return;
    }
    if (user?.role === "senior") {
      toast.error("Seniors cannot initiate chats with other seniors.");
      return;
    }
    setChatOpen(true);
  };

  const handleSubmitReview = () => {
    if (!reviewText.trim()) { toast.error("Please write something!"); return; }
    toast.success("Review submitted! Thank you 🌟");
    setReviewText("");
    setReviewOpen(false);
  };

  // ── Loading ──
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground animate-pulse">Loading profile…</p>
        </div>
      </div>
    );
  }

  // ── Not found ──
  if (notFound || !senior) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center">
        <div className="size-20 rounded-3xl bg-muted grid place-items-center text-4xl">😕</div>
        <h2 className="text-2xl font-bold">Senior profile not found</h2>
        <p className="text-muted-foreground text-sm max-w-sm">
          This mentor may have removed their profile or has not completed senior onboarding.
        </p>
        <Link
          to="/seniors"
          className="px-5 py-2.5 rounded-xl gradient-brand text-white text-sm font-medium shadow-glow"
        >
          ← Back to Seniors
        </Link>
      </div>
    );
  }

  const initial = senior.fullName?.[0]?.toUpperCase() ?? "S";
  const avgRating = senior.rating > 0 ? senior.rating.toFixed(1) : null;

  const tabs: { key: Tab; label: string; icon: any }[] = [
    { key: "about", label: "About", icon: BookOpen },
    { key: "topics", label: `Topics (${senior.topics?.length ?? 0})`, icon: ThumbsUp },
    { key: "reviews", label: `Reviews (${senior.reviews ?? 0})`, icon: Star },
  ];

  return (
    <>
      <div className="space-y-6">
        {/* Back */}
        <div className="flex items-center justify-between">
          <Link
            to="/seniors"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition"
          >
            <ArrowLeft className="size-4" /> Back to Seniors
          </Link>
          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => { setLiked(!liked); toast(liked ? "Removed from favourites" : "Added to favourites ❤️"); }}
              className={`size-9 rounded-xl border grid place-items-center transition ${liked ? "bg-rose-50 border-rose-200 text-rose-500" : "border-border hover:bg-accent"}`}
            >
              <Heart className={`size-4 ${liked ? "fill-rose-500" : ""}`} />
            </motion.button>
            <button
              onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success("Profile link copied! 🔗"); }}
              className="size-9 rounded-xl border border-border hover:bg-accent grid place-items-center transition"
            >
              <Share2 className="size-4" />
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_320px] gap-6">
          {/* ── Left ── */}
          <div className="space-y-5">
            {/* Profile header card */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-3xl border border-border shadow-soft overflow-hidden"
            >
              {/* Gradient banner */}
              <div className="h-32 relative overflow-hidden" style={{ background: "linear-gradient(135deg, #6D4AFF 0%, #7C3AED 50%, #0EA5E9 100%)" }}>
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.15),transparent)]" />
                <div className="absolute -bottom-6 -right-6 size-24 rounded-full bg-white/10" />
              </div>

              <div className="px-6 pb-6">
                {/* Avatar row */}
                <div className="flex items-end justify-between -mt-10 mb-4">
                  <div className="relative">
                    {senior.photoURL ? (
                      <img
                        src={senior.photoURL}
                        alt={senior.fullName}
                        className="size-20 rounded-2xl object-cover border-4 border-card shadow-glow"
                      />
                    ) : (
                      <div
                        className="size-20 rounded-2xl grid place-items-center text-white font-bold text-2xl border-4 border-card shadow-glow"
                        style={{ background: "linear-gradient(135deg, #6D4AFF, #0EA5E9)" }}
                      >
                        {initial}
                      </div>
                    )}
                    {senior.isVerified && (
                      <span className="absolute -bottom-1 -right-1 size-6 rounded-full bg-emerald-500 border-2 border-card grid place-items-center">
                        <BadgeCheck className="size-3.5 text-white" />
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 pb-1">
                    {senior.isVerified && (
                      <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                        ✓ Verified Student
                      </span>
                    )}
                    <span className="px-2 py-1 rounded-full text-[10px] font-semibold bg-primary/10 text-primary">
                      🔥 Mentor
                    </span>
                  </div>
                </div>

                {/* Name & info */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-2xl font-bold">{senior.fullName}</h1>
                    <BadgeCheck className="size-5 text-primary" />
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
                    <MapPin className="size-3.5" />
                    <span>{senior.college || "College not specified"}</span>
                    {senior.branch && <><span>·</span><span className="font-medium text-foreground">{senior.branch}</span></>}
                    {senior.year && <><span>·</span><span>{senior.year}</span></>}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
                    {senior.hostel && <span className="px-2 py-1 rounded-lg bg-muted">{senior.hostel}</span>}
                    {senior.city && <span className="px-2 py-1 rounded-lg bg-muted">{senior.city}</span>}
                    {senior.availableHours && (
                      <span className="px-2 py-1 rounded-lg bg-muted flex items-center gap-1">
                        <Clock className="size-3" /> {senior.availableHours}
                      </span>
                    )}
                  </div>
                </div>

                {/* Stats row */}
                <div className="mt-5 grid grid-cols-4 gap-2">
                  {[
                    { icon: Star, label: "Rating", value: avgRating ?? "New", color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-950/30" },
                    { icon: MessageSquare, label: "Answered", value: senior.answered, color: "text-sky-500", bg: "bg-sky-50 dark:bg-sky-950/30" },
                    { icon: Zap, label: "Response", value: senior.responseTime || "—", color: "text-violet-500", bg: "bg-violet-50 dark:bg-violet-950/30" },
                    { icon: Eye, label: "Views", value: `${senior.profileViews}+`, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-950/30" },
                  ].map((s) => (
                    <div key={s.label} className={`${s.bg} rounded-2xl p-3 text-center`}>
                      <s.icon className={`size-4 mx-auto mb-1 ${s.color}`} />
                      <div className="font-bold text-sm">{s.value}</div>
                      <div className="text-[10px] text-muted-foreground">{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* ── Tabs ── */}
            <div className="bg-card rounded-2xl border border-border shadow-soft overflow-hidden">
              {/* Tab bar */}
              <div className="flex border-b border-border">
                {tabs.map((t) => (
                  <button
                    key={t.key}
                    onClick={() => setActiveTab(t.key)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-3.5 text-sm font-medium transition relative ${activeTab === t.key ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    <t.icon className="size-3.5" />
                    {t.label}
                    {activeTab === t.key && (
                      <motion.div layoutId="tab-indicator" className="absolute bottom-0 left-0 right-0 h-0.5 gradient-brand rounded-full" />
                    )}
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="p-5"
                >
                  {/* About */}
                  {activeTab === "about" && (
                    <div className="space-y-4">
                      {senior.bio ? (
                        <p className="text-sm text-muted-foreground leading-relaxed">{senior.bio}</p>
                      ) : (
                        <p className="text-sm text-muted-foreground italic">Bio not added yet.</p>
                      )}
                      <div className="grid sm:grid-cols-2 gap-3 pt-2">
                        {[
                          { label: "Available Hours", value: senior.availableHours || "Not specified", icon: Clock },
                          { label: "Max Queries / Week", value: senior.maxQueriesPerWeek ? `${senior.maxQueriesPerWeek} queries` : "Not specified", icon: MessageSquare },
                          { label: "Accommodation", value: senior.hostel || "Not specified", icon: MapPin },
                          { label: "Questions Answered", value: `${senior.answered} total`, icon: CheckCircle2 },
                        ].map((d) => (
                          <div key={d.label} className="flex items-center gap-3 bg-muted/40 rounded-xl p-3">
                            <d.icon className="size-4 text-primary shrink-0" />
                            <div>
                              <div className="text-[10px] text-muted-foreground">{d.label}</div>
                              <div className="text-sm font-semibold">{d.value}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Topics */}
                  {activeTab === "topics" && (
                    <div>
                      {senior.topics?.length > 0 ? (
                        <>
                          <p className="text-sm text-muted-foreground mb-4">Ask {senior.fullName.split(" ")[0]} anything about these topics:</p>
                          <div className="flex flex-wrap gap-2">
                            {senior.topics.map((t, i) => (
                              <motion.span
                                key={t}
                                initial={{ opacity: 0, scale: 0.85 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.04 }}
                                className="px-4 py-2 rounded-xl bg-accent text-primary text-sm font-medium border border-accent hover:bg-primary hover:text-white hover:border-primary cursor-pointer transition"
                                onClick={handleChatClick}
                              >
                                {t}
                              </motion.span>
                            ))}
                          </div>
                          <p className="text-xs text-muted-foreground mt-4">💡 Click a topic to start a conversation</p>
                        </>
                      ) : (
                        <p className="text-sm text-muted-foreground italic">No topics added yet.</p>
                      )}
                    </div>
                  )}

                  {/* Reviews */}
                  {activeTab === "reviews" && (
                    <div className="space-y-4">
                      {/* Rating summary */}
                      <div className="flex items-center gap-4 p-4 bg-amber-50 dark:bg-amber-950/20 rounded-2xl border border-amber-200 dark:border-amber-800">
                        <div className="text-center">
                          <div className="text-4xl font-black text-amber-500">{avgRating ?? "—"}</div>
                          <div className="flex items-center gap-0.5 justify-center mt-1">
                            {Array.from({ length: 5 }).map((_, j) => (
                              <Star key={j} className={`size-3.5 ${j < Math.round(senior.rating ?? 0) ? "fill-amber-400 text-amber-400" : "text-muted"}`} />
                            ))}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">{senior.reviews} reviews</div>
                        </div>
                        <div className="flex-1 text-sm text-muted-foreground">
                          {senior.reviews === 0
                            ? "No reviews yet. Be the first to leave one!"
                            : "Based on junior feedback."}
                        </div>
                      </div>

                      {/* Write review CTA */}
                      <button
                        onClick={() => setReviewOpen(true)}
                        className="w-full py-3 rounded-xl border-2 border-dashed border-border text-sm text-muted-foreground hover:border-primary/40 hover:text-primary transition flex items-center justify-center gap-2"
                      >
                        <Star className="size-4" /> Write a Review
                      </button>
                      <p className="text-xs text-center text-muted-foreground">Review submission — full backend coming in Phase 2 🚀</p>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* ── Right sticky sidebar ── */}
          <div className="space-y-4">
            {/* Chat CTA */}
            <motion.div
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-card rounded-2xl p-5 border border-border shadow-soft sticky top-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="relative">
                  {senior.photoURL ? (
                    <img src={senior.photoURL} alt={senior.fullName} className="size-14 rounded-2xl object-cover border-2 border-primary/20" />
                  ) : (
                    <div className="size-14 rounded-2xl grid place-items-center text-white font-bold text-xl shadow-glow" style={{ background: "linear-gradient(135deg,#6D4AFF,#0EA5E9)" }}>
                      {initial}
                    </div>
                  )}
                  {senior.isVerified && (
                    <span className="absolute -bottom-0.5 -right-0.5 size-4 rounded-full bg-emerald-500 border-2 border-card" />
                  )}
                </div>
                <div>
                  <div className="font-semibold flex items-center gap-1">{senior.fullName} <BadgeCheck className="size-4 text-primary" /></div>
                  <div className="text-xs text-muted-foreground">{senior.branch || "—"} · {senior.year || "—"}</div>
                </div>
              </div>

              <div className="space-y-2 mb-5">
                {[
                  { icon: Zap, text: `Responds in ${senior.responseTime || "a few hours"}`, color: "text-amber-500" },
                  { icon: Clock, text: `Available: ${senior.availableHours || "Flexible"}`, color: "text-muted-foreground" },
                  { icon: CheckCircle2, text: `${senior.answered} questions answered`, color: "text-emerald-500" },
                  { icon: Flame, text: `${senior.profileViews}+ profile views`, color: "text-orange-400" },
                ].map((d) => (
                  <div key={d.text} className="flex items-center gap-2.5 text-sm">
                    <d.icon className={`size-4 ${d.color} shrink-0`} />
                    <span className="text-muted-foreground">{d.text}</span>
                  </div>
                ))}
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleChatClick}
                className="w-full py-3.5 rounded-2xl gradient-brand text-white font-semibold flex items-center justify-center gap-2 shadow-glow hover:opacity-95 transition text-sm"
              >
                <MessageSquare className="size-4" /> Chat with {senior.fullName.split(" ")[0]}
              </motion.button>
              <button
                onClick={() => setActiveTab("topics")}
                className="w-full py-2.5 mt-2 rounded-2xl border border-border text-sm font-medium hover:bg-accent transition"
              >
                Ask a Quick Question
              </button>

              <div className="mt-4 pt-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Users className="size-3.5" />
                  {senior.reviews} juniors reviewed
                </div>
                <div className="flex items-center gap-1">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                  {avgRating ?? "Not rated"} / 5
                </div>
              </div>
            </motion.div>

            {/* Verified badge */}
            {senior.isVerified ? (
              <div className="bg-card rounded-2xl p-4 border border-border shadow-soft flex items-center gap-3">
                <div className="size-10 rounded-xl bg-emerald-100 text-emerald-600 grid place-items-center shrink-0">
                  <BadgeCheck className="size-5" />
                </div>
                <div>
                  <div className="font-semibold text-sm">Verified Student</div>
                  <div className="text-xs text-muted-foreground">College email verified ✓</div>
                </div>
              </div>
            ) : (
              <div className="bg-card rounded-2xl p-4 border border-border shadow-soft flex items-center gap-3">
                <div className="size-10 rounded-xl bg-amber-100 text-amber-600 grid place-items-center shrink-0">
                  <BadgeCheck className="size-5" />
                </div>
                <div>
                  <div className="font-semibold text-sm">Verification Pending</div>
                  <div className="text-xs text-muted-foreground">Admin review in progress</div>
                </div>
              </div>
            )}

            {/* Achievement */}
            <div className="rounded-2xl p-4 shadow-glow relative overflow-hidden" style={{ background: "linear-gradient(135deg,#6D4AFF,#0EA5E9)" }}>
              <div className="absolute -top-4 -right-4 size-16 rounded-full bg-white/10" />
              <div className="relative flex items-center gap-3">
                <Award className="size-6 text-amber-300 shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-white">College Mentor ⭐</div>
                  <div className="text-xs text-white/80">
                    {senior.answered > 0
                      ? `Answered ${senior.answered} questions`
                      : "Just joined — be their first chat!"}
                  </div>
                </div>
              </div>
            </div>

            {/* Leave a review */}
            <button
              onClick={() => setReviewOpen(true)}
              className="w-full py-3 rounded-2xl border border-border bg-card hover:bg-accent text-sm font-medium transition flex items-center justify-center gap-2 shadow-soft"
            >
              <Star className="size-4 text-amber-400" /> Leave a Review
            </button>
          </div>
        </div>
      </div>

      {/* ── Chat Modal ── */}
      {chatOpen && senior && (
        <FirstMessageModal senior={senior} onClose={() => setChatOpen(false)} />
      )}

      {/* ── Review Modal ── */}
      <AnimatePresence>
        {reviewOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
              onClick={() => setReviewOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 lg:inset-auto lg:top-1/2 lg:left-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:w-[480px] z-50 bg-card rounded-3xl border border-border shadow-2xl p-6"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-lg">Leave a Review</h3>
                <button onClick={() => setReviewOpen(false)} className="size-8 rounded-xl border border-border grid place-items-center hover:bg-accent transition">
                  <X className="size-4" />
                </button>
              </div>
              <div className="flex items-center gap-3 mb-5 p-3 rounded-2xl bg-muted/40">
                <div className="size-10 rounded-full grid place-items-center text-white font-bold text-sm shadow-sm" style={{ background: "linear-gradient(135deg,#6D4AFF,#0EA5E9)" }}>
                  {initial}
                </div>
                <div>
                  <div className="font-semibold text-sm">{senior.fullName}</div>
                  <div className="text-xs text-muted-foreground">{senior.branch} · {senior.year}</div>
                </div>
              </div>
              <div className="mb-4">
                <div className="text-sm font-medium mb-2">Your Rating</div>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onMouseEnter={() => setHoverStar(star)}
                      onMouseLeave={() => setHoverStar(0)}
                      onClick={() => setReviewRating(star)}
                    >
                      <Star className={`size-8 transition ${star <= (hoverStar || reviewRating) ? "fill-amber-400 text-amber-400 scale-110" : "text-muted"}`} />
                    </button>
                  ))}
                  <span className="ml-2 text-sm font-bold text-amber-500">
                    {["", "Poor", "Fair", "Good", "Great", "Amazing!"][hoverStar || reviewRating]}
                  </span>
                </div>
              </div>
              <div className="mb-5">
                <div className="text-sm font-medium mb-2">Your Review</div>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder={`Share your experience chatting with ${senior.fullName.split(" ")[0]}…`}
                  rows={4}
                  className="w-full px-4 py-3 rounded-2xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-ring/30 text-sm resize-none"
                />
              </div>
              <div className="flex gap-3">
                <button onClick={() => setReviewOpen(false)} className="flex-1 py-3 rounded-2xl border border-border text-sm font-medium hover:bg-accent transition">Cancel</button>
                <motion.button
                  whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
                  onClick={handleSubmitReview}
                  className="flex-1 py-3 rounded-2xl gradient-brand text-white text-sm font-semibold shadow-glow"
                >
                  Submit Review ⭐
                </motion.button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
