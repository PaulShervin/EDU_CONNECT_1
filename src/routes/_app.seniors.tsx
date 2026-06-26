import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare, Filter, Zap, Star, BadgeCheck, Sparkles,
  Search, X, ChevronLeft, ChevronRight, RefreshCw, AlertCircle,
  MapPin, Clock, Users, SlidersHorizontal,
} from "lucide-react";
import { useSeniors } from "@/hooks/useSeniors";
import type { SeniorFilters } from "@/hooks/useSeniors";
import type { SeniorProfile } from "@/types/senior";
import { FirstMessageModal } from "@/components/FirstMessageModal";
import { useAuth } from "@/hooks/useAuth";
import { useState, useEffect, useRef, useCallback } from "react";
import { toast } from "sonner";
import { useConversations } from "@/hooks/useConversations";
import { useNavigate } from "@tanstack/react-router";
import type { Conversation } from "@/types/chat";

export const Route = createFileRoute("/_app/seniors")({
  head: () => ({
    meta: [
      { title: "Talk to Seniors — Edu_Connect" },
      { name: "description", content: "Discover and connect with verified college seniors for real campus insights." },
    ],
  }),
  component: Seniors,
});

const YEAR_OPTIONS = ["2nd Year", "3rd Year", "4th Year", "Graduated"];
const HOSTEL_OPTIONS = ["Hosteller", "Day Scholar"];

// ── Debounce helper ────────────────────────────────────────────────────────
function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

// ── Senior Card ────────────────────────────────────────────────────────────
function SeniorCard({ senior, conversation, onChatClick }: { senior: SeniorProfile; conversation?: Conversation; onChatClick: (s: SeniorProfile) => void }) {
  const initial = senior.fullName?.[0]?.toUpperCase() ?? "S";
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl border border-border p-5 shadow-soft hover:border-primary/30 hover:shadow-md transition group"
    >
      <div className="flex gap-4">
        {senior.photoURL ? (
          <img
            src={senior.photoURL}
            alt={senior.fullName}
            className="size-16 rounded-full object-cover shrink-0 border-2 border-primary/20"
          />
        ) : (
          <div className="size-16 rounded-full gradient-brand grid place-items-center text-white font-semibold text-lg shrink-0 shadow-glow">
            {initial}
          </div>
        )}
        <div className="flex-1 min-w-0">
          {/* Name row */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="font-semibold">{senior.fullName}</div>
            <BadgeCheck className="size-4 text-primary shrink-0" />
            {senior.isVerified && (
              <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-success/15 text-success">
                ✓ Verified
              </span>
            )}
            {conversation?.status === "pending" && (
              <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-amber-100 text-amber-700">
                Pending Request
              </span>
            )}
            {conversation?.status === "accepted" && (
              <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-emerald-100 text-emerald-700">
                Connected
              </span>
            )}
            {conversation?.status === "blocked" && (
              <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-destructive/15 text-destructive">
                Blocked
              </span>
            )}
          </div>
          <div className="text-sm text-muted-foreground mt-0.5 flex items-center gap-1">
            <MapPin className="size-3.5 shrink-0" />
            <span className="truncate">{senior.college}</span>
          </div>
          <div className="text-xs text-muted-foreground">{senior.branch} · {senior.year}</div>
          <div className="flex gap-1.5 mt-2 flex-wrap text-[10px]">
            <span className="px-2 py-0.5 rounded-md bg-muted">{senior.hostel}</span>
            {senior.city && (
              <span className="px-2 py-0.5 rounded-md bg-muted">{senior.city}</span>
            )}
          </div>

          {/* Topics */}
          {senior.topics?.length > 0 && (
            <div className="mt-3">
              <div className="text-xs font-medium text-muted-foreground mb-1.5">Can help with</div>
              <div className="flex gap-1.5 flex-wrap">
                {senior.topics.slice(0, 5).map((t) => (
                  <span key={t} className="text-[10px] px-2 py-0.5 rounded-md bg-accent text-primary font-medium">{t}</span>
                ))}
                {senior.topics.length > 5 && (
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-muted text-muted-foreground">+{senior.topics.length - 5} more</span>
                )}
              </div>
            </div>
          )}

          {/* Stats + Actions */}
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-1 text-xs">
              {senior.responseTime && (
                <div className="flex items-center gap-1.5">
                  <Zap className="size-3.5 text-amber-500" />
                  <span className="font-semibold">{senior.responseTime}</span>
                  <span className="text-muted-foreground">response</span>
                </div>
              )}
              {(senior.rating > 0) && (
                <div className="flex items-center gap-1.5">
                  <Star className="size-3.5 text-amber-500 fill-amber-500" />
                  <span className="font-semibold">{senior.rating.toFixed(1)}</span>
                  <span className="text-muted-foreground">({senior.reviews} reviews)</span>
                </div>
              )}
              {senior.answered > 0 && (
                <div className="flex items-center gap-1.5">
                  <MessageSquare className="size-3.5 text-muted-foreground" />
                  <span className="font-semibold">{senior.answered}</span>
                  <span className="text-muted-foreground">answered</span>
                </div>
              )}
            </div>
            <div className="md:col-span-2 flex flex-col gap-2 md:items-end justify-end">
              {!conversation ? (
                <button
                  onClick={() => onChatClick(senior)}
                  className="px-4 py-2 rounded-xl border border-primary text-primary text-sm font-medium hover:bg-accent transition flex items-center justify-center gap-2"
                >
                  <MessageSquare className="size-4" /> Chat Now
                </button>
              ) : (
                <button
                  onClick={() => navigate({ to: "/chat" })}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition flex items-center justify-center gap-2 ${
                    conversation.status === "blocked"
                      ? "bg-destructive/10 text-destructive border-transparent cursor-not-allowed"
                      : "gradient-brand text-white shadow-glow hover:opacity-90 border-transparent"
                  }`}
                  disabled={conversation.status === "blocked"}
                >
                  {conversation.status === "pending" && <><Clock className="size-4" /> Pending Request</>}
                  {conversation.status === "accepted" && <><MessageSquare className="size-4" /> Message</>}
                  {conversation.status === "blocked" && <><AlertCircle className="size-4" /> Blocked</>}
                </button>
              )}
              <Link
                to="/seniors/$id"
                params={{ id: senior.uid }}
                className="text-xs text-primary font-medium text-center hover:underline mt-1"
              >
                View Profile →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ── Skeleton Card ─────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="bg-card rounded-2xl border border-border p-5 shadow-soft animate-pulse">
      <div className="flex gap-4">
        <div className="size-16 rounded-full bg-muted shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-muted rounded w-1/2" />
          <div className="h-3 bg-muted rounded w-3/4" />
          <div className="h-3 bg-muted rounded w-1/4" />
          <div className="h-8 bg-muted rounded mt-4 w-full" />
        </div>
      </div>
    </div>
  );
}

// ── Active Filter Chip ─────────────────────────────────────────────────────
function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold border border-primary/20">
      {label}
      <button onClick={onRemove} className="hover:text-destructive transition">
        <X className="size-3" />
      </button>
    </span>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────
function Seniors() {
  const { userData } = useAuth();
  const { conversations } = useConversations();
  const [selectedSenior, setSelectedSenior] = useState<SeniorProfile | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [filterState, setFilterState] = useState<SeniorFilters>({
    search: "",
    college: "",
    branch: "",
    year: "",
    hostel: "",
    topic: "",
    city: "",
    verifiedOnly: false,
  });

  const debouncedSearch = useDebounce(searchInput, 300);

  // Merge debounced search into filters
  const activeFilters: SeniorFilters = { ...filterState, search: debouncedSearch };

  const {
    seniors,
    allFiltered,
    loading,
    error,
    page,
    hasNextPage,
    hasPrevPage,
    nextPage,
    prevPage,
    resetPagination,
    refetch,
  } = useSeniors({ filters: activeFilters, pageSize: 8 });

  // Reset pagination when filters change
  const prevFilters = useRef(activeFilters);
  useEffect(() => {
    const changed = JSON.stringify(prevFilters.current) !== JSON.stringify(activeFilters);
    if (changed) {
      resetPagination();
      prevFilters.current = activeFilters;
    }
  }, [activeFilters, resetPagination]);

  const setFilter = useCallback(<K extends keyof SeniorFilters>(key: K, val: SeniorFilters[K]) => {
    setFilterState((prev) => ({ ...prev, [key]: val }));
  }, []);

  const clearFilters = useCallback(() => {
    setSearchInput("");
    setFilterState({ search: "", college: "", branch: "", year: "", hostel: "", topic: "", city: "", verifiedOnly: false });
  }, []);

  // Active filter chips
  const chips: { label: string; clear: () => void }[] = [];
  if (filterState.college) chips.push({ label: `College: ${filterState.college}`, clear: () => setFilter("college", "") });
  if (filterState.branch) chips.push({ label: `Branch: ${filterState.branch}`, clear: () => setFilter("branch", "") });
  if (filterState.year) chips.push({ label: `Year: ${filterState.year}`, clear: () => setFilter("year", "") });
  if (filterState.hostel) chips.push({ label: filterState.hostel, clear: () => setFilter("hostel", "") });
  if (filterState.topic) chips.push({ label: `Topic: ${filterState.topic}`, clear: () => setFilter("topic", "") });
  if (filterState.city) chips.push({ label: `City: ${filterState.city}`, clear: () => setFilter("city", "") });
  if (filterState.verifiedOnly) chips.push({ label: "Verified only", clear: () => setFilter("verifiedOnly", false) });

  const start = (page - 1) * 8 + 1;
  const end = Math.min(start + seniors.length - 1, allFiltered.length);

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex items-start gap-3">
        <div className="size-12 rounded-2xl bg-accent text-primary grid place-items-center shrink-0">
          <MessageSquare className="size-5" />
        </div>
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold">Talk to Real Seniors</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Find verified college mentors by college, branch, topic, or availability.
          </p>
        </div>
      </div>

      {/* ── Search Bar ── */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search by name, college, branch, city, or topic…"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-card border border-border focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary/30 transition text-sm shadow-soft"
        />
        {searchInput && (
          <button
            onClick={() => setSearchInput("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {/* ── Verified Banner ── */}
      <div className="flex items-center gap-3 rounded-xl border border-accent bg-accent/40 p-3 text-sm">
        <BadgeCheck className="size-5 text-primary shrink-0" />
        <span className="flex-1">These are current college students who signed up on Edu_Connect.</span>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="flex items-center gap-1.5 text-primary font-medium text-xs hover:underline"
        >
          <SlidersHorizontal className="size-3.5" /> Filters
        </button>
      </div>

      {/* ── Active Filter Chips ── */}
      {chips.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          {chips.map((c) => (
            <FilterChip key={c.label} label={c.label} onRemove={c.clear} />
          ))}
          <button
            onClick={clearFilters}
            className="text-xs text-muted-foreground hover:text-destructive transition font-medium"
          >
            Clear all
          </button>
        </div>
      )}

      {/* ── Main 2-col layout ── */}
      <div className="flex flex-col-reverse lg:grid lg:grid-cols-[1fr_300px] gap-6">
        {/* ── Left: Senior List ── */}
        <div className="space-y-4">
          {/* Count + sort */}
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              {loading ? (
                <span className="animate-pulse">Loading seniors…</span>
              ) : allFiltered.length > 0 ? (
                <span>
                  Showing <strong className="text-foreground">{start}–{end}</strong> of{" "}
                  <strong className="text-foreground">{allFiltered.length}</strong> seniors · Page {page}
                </span>
              ) : (
                <span>No seniors found</span>
              )}
            </div>
            <button
              onClick={() => refetch()}
              className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 transition"
            >
              <RefreshCw className="size-3.5" /> Refresh
            </button>
          </div>

          {/* Error state */}
          {error && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-2xl p-5 flex items-center gap-3">
              <AlertCircle className="size-5 text-destructive shrink-0" />
              <div className="flex-1">
                <div className="font-semibold text-sm text-destructive">Failed to load seniors</div>
                <div className="text-xs text-muted-foreground mt-0.5">{error}</div>
              </div>
              <button
                onClick={() => refetch()}
                className="px-3 py-1.5 rounded-xl bg-destructive/10 text-destructive text-xs font-medium hover:bg-destructive/20 transition"
              >
                Retry
              </button>
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && allFiltered.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16 space-y-3"
            >
              <div className="size-16 rounded-3xl bg-muted grid place-items-center mx-auto text-3xl">🔍</div>
              <h3 className="font-semibold text-lg">No seniors found</h3>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                Try adjusting your search or filters. If you're expecting seniors, they may not have completed their profile yet.
              </p>
              {chips.length > 0 && (
                <button onClick={clearFilters} className="text-sm text-primary font-medium hover:underline">
                  Clear filters
                </button>
              )}
            </motion.div>
          )}

          {/* Senior cards */}
          {!loading && !error && seniors.length > 0 && (
            <div className="space-y-4">
              <AnimatePresence mode="sync">
                {seniors.map((s) => {
                  const existingConversation = conversations.find(c => c.seniorId === s.uid);
                  return (
                    <SeniorCard 
                      key={s.uid} 
                      senior={s}
                      conversation={existingConversation}
                      onChatClick={(s) => {
                        if (userData?.role === "senior") {
                          toast.error("Seniors cannot initiate chats with other seniors.");
                          return;
                        }
                        setSelectedSenior(s);
                      }} 
                    />
                  );
                })}
              </AnimatePresence>
            </div>
          )}

          {/* Pagination */}
          {!loading && !error && allFiltered.length > 0 && (
            <div className="flex items-center justify-between pt-2">
              <button
                onClick={prevPage}
                disabled={!hasPrevPage}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-accent transition"
              >
                <ChevronLeft className="size-4" /> Previous
              </button>
              <span className="text-sm text-muted-foreground">Page {page}</span>
              <button
                onClick={nextPage}
                disabled={!hasNextPage}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-accent transition"
              >
                Next <ChevronRight className="size-4" />
              </button>
            </div>
          )}
        </div>

        {/* ── Right: Filter Sidebar ── */}
        <aside className={`space-y-4 ${sidebarOpen ? "block" : "hidden lg:block"}`}>
          <div className="bg-card rounded-2xl p-5 border border-border shadow-soft">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold flex items-center gap-2">
                <Filter className="size-4 text-primary" /> Filters
              </h3>
              {chips.length > 0 && (
                <button onClick={clearFilters} className="text-xs text-primary font-medium hover:underline">
                  Reset all
                </button>
              )}
            </div>

            <div className="space-y-4">
              {/* College */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1.5">College</label>
                <input
                  type="text"
                  placeholder="e.g. PSG College of Technology"
                  value={filterState.college}
                  onChange={(e) => setFilter("college", e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary/30 transition"
                />
              </div>

              {/* Branch */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1.5">Branch</label>
                <input
                  type="text"
                  placeholder="e.g. CSE, ECE, IT"
                  value={filterState.branch}
                  onChange={(e) => setFilter("branch", e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary/30 transition"
                />
              </div>

              {/* Year */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1.5">Year</label>
                <div className="flex flex-wrap gap-2">
                  {YEAR_OPTIONS.map((y) => (
                    <button
                      key={y}
                      onClick={() => setFilter("year", filterState.year === y ? "" : y)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${filterState.year === y ? "bg-primary text-white border-transparent" : "border-border hover:border-primary/40 hover:bg-accent"}`}
                    >
                      {y}
                    </button>
                  ))}
                </div>
              </div>

              {/* Hostel */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1.5">Accommodation</label>
                <div className="flex gap-2">
                  {HOSTEL_OPTIONS.map((h) => (
                    <button
                      key={h}
                      onClick={() => setFilter("hostel", filterState.hostel === h ? "" : h)}
                      className={`flex-1 py-2 rounded-xl text-xs font-medium border transition ${filterState.hostel === h ? "bg-primary text-white border-transparent" : "border-border hover:border-primary/40 hover:bg-accent"}`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </div>

              {/* Topic */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1.5">Topic</label>
                <input
                  type="text"
                  placeholder="e.g. Placements, Coding"
                  value={filterState.topic}
                  onChange={(e) => setFilter("topic", e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary/30 transition"
                />
              </div>

              {/* City */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-1.5">City</label>
                <input
                  type="text"
                  placeholder="e.g. Coimbatore"
                  value={filterState.city}
                  onChange={(e) => setFilter("city", e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary/30 transition"
                />
              </div>

              {/* Verified only */}
              <label className="flex items-center gap-3 cursor-pointer">
                <div
                  onClick={() => setFilter("verifiedOnly", !filterState.verifiedOnly)}
                  className={`w-10 h-6 rounded-full transition-all relative ${filterState.verifiedOnly ? "bg-primary" : "bg-muted"}`}
                >
                  <span className={`absolute top-1 size-4 rounded-full bg-white shadow transition-all ${filterState.verifiedOnly ? "left-5" : "left-1"}`} />
                </div>
                <span className="text-sm font-medium">Verified seniors only</span>
              </label>

              <button
                onClick={() => {
                  setSearchInput("");
                  setFilterState({ search: "", college: "", branch: "", year: "", hostel: "", topic: "", city: "", verifiedOnly: false });
                }}
                className="w-full py-2.5 rounded-xl border border-border text-sm font-medium hover:bg-accent transition"
              >
                Clear All Filters
              </button>
            </div>
          </div>

          {/* CTA Banner */}
          <div className="rounded-2xl p-5 gradient-brand text-white shadow-glow relative overflow-hidden">
            <div className="absolute -top-6 -right-6 size-20 rounded-full bg-white/10" />
            <h3 className="font-semibold text-base flex items-center gap-2 relative">
              Got a question? <Sparkles className="size-4" />
            </h3>
            <p className="text-sm opacity-90 mt-1 relative">
              Ask anything to our real college seniors and get honest answers.
            </p>
            <div className="flex items-center gap-1.5 mt-3 text-xs text-white/80 relative">
              <Users className="size-3.5" />
              <span>All mentors are real students</span>
            </div>
          </div>
        </aside>
      </div>

      {selectedSenior && (
        <FirstMessageModal senior={selectedSenior} onClose={() => setSelectedSenior(null)} />
      )}
    </div>
  );
}
