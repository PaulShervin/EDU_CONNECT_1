import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useMemo, useRef } from "react";
import {
  Bell, Mail, Megaphone, Calendar, Building2, MessageSquare, Heart,
  BarChart3, Users, Check, CheckCheck, Trash2, X, Phone, Filter,
  Sparkles, RefreshCw, Loader2, AlertCircle, BellOff, Clock, ChevronDown,
  Send, Plus, Save, Edit3, ShieldCheck,
} from "lucide-react";
import { useNotifications, Notification } from "@/hooks/useNotifications";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — Edu_Connect" },
      { name: "description", content: "Stay updated with important alerts and activity." },
    ],
  }),
  component: Notifications,
});

const iconMap: Record<string, any> = {
  college: Building2,
  message: MessageSquare,
  heart: Heart,
  predict: BarChart3,
  calendar: Calendar,
  users: Users,
  bell: Bell,
  mail: Mail,
};

const colorMap: Record<string, string> = {
  Recommendation: "bg-violet-500/10 text-violet-500 border-violet-500/20",
  Message: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  Update: "bg-rose-500/10 text-rose-500 border-rose-500/20",
  Prediction: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  Reminder: "bg-sky-500/10 text-sky-500 border-sky-500/20",
  System: "bg-slate-500/10 text-slate-500 border-slate-500/20",
  Welcome: "bg-fuchsia-500/10 text-fuchsia-500 border-fuchsia-500/20",
};

const badgeColorMap: Record<string, string> = {
  Recommendation: "bg-violet-500/15 text-violet-600 dark:text-violet-400",
  Message: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  Update: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
  Prediction: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  Reminder: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
  System: "bg-slate-500/15 text-slate-600 dark:text-slate-400",
  Welcome: "bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-400",
};

function formatTime(ts: any): string {
  if (!ts) return "";
  const date = ts.toDate ? ts.toDate() : new Date(ts);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

type FilterTab = "All" | "Unread" | "Recommendation" | "Message" | "Update" | "Prediction" | "Reminder" | "System" | "Welcome";

function Notifications() {
  const { user, userData, updateUserProfile } = useAuth();
  const {
    notifications,
    loading,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    seedWelcomeNotifications,
    createNotification,
  } = useNotifications();

  const [activeFilter, setActiveFilter] = useState<FilterTab>("All");
  const [showClearModal, setShowClearModal] = useState(false);
  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Phone registration state
  const [phoneInput, setPhoneInput] = useState("");
  const [savingPhone, setSavingPhone] = useState(false);

  const email = userData?.email || user?.email || "Not set";
  const phone = userData?.phone || "";
  const hasPhone = phone.length > 0;

  // ── Auto-seed welcome notifications on first visit ────────────────────
  const seededRef = useRef(false);
  useEffect(() => {
    if (!loading && notifications.length === 0 && user && userData && !seededRef.current) {
      seededRef.current = true;
      seedWelcomeNotifications().catch(console.error);
    }
  }, [loading, notifications.length, user, userData]);

  // ── Filter logic ─────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    if (activeFilter === "All") return notifications;
    if (activeFilter === "Unread") return notifications.filter((n) => n.unread);
    return notifications.filter((n) => n.type === activeFilter);
  }, [notifications, activeFilter]);

  // ── Count per type ─────────────────────────────────────────────────────
  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    notifications.forEach((n) => {
      counts[n.type] = (counts[n.type] || 0) + 1;
    });
    return counts;
  }, [notifications]);

  // ── Handle mark all ────────────────────────────────────────────────────
  const handleMarkAllRead = async () => {
    try {
      await markAllAsRead();
      toast.success("All notifications marked as read ✓");
    } catch (error) {
      toast.error("Failed to update notifications");
    }
  };

  // ── Handle seed welcome notifications ──────────────────────────────────
  const handleSeedNotifications = async () => {
    setSeeding(true);
    try {
      await seedWelcomeNotifications();
      toast.success("Notifications generated! 🎉");
    } catch (error: any) {
      console.error("Seed error:", error);
      toast.error(error?.message || "Failed to create notifications");
    } finally {
      setSeeding(false);
    }
  };

  // ── Handle clear all ───────────────────────────────────────────────────
  const handleClearAll = async () => {
    try {
      await clearAll();
      toast.success("All notifications cleared");
      setShowClearModal(false);
    } catch (error) {
      toast.error("Failed to clear notifications");
    }
  };

  // ── Handle delete single notification ──────────────────────────────────
  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteNotification(id);
      toast.success("Notification removed");
    } catch {
      toast.error("Failed to delete");
    }
  };

  // ── Handle click on notification ───────────────────────────────────────
  const handleNotifClick = async (n: Notification) => {
    if (n.unread) {
      await markAsRead(n.id);
    }
    setExpandedId(expandedId === n.id ? null : n.id);
  };

  // ── Handle phone registration ──────────────────────────────────────────
  const handleSavePhone = async () => {
    const cleaned = phoneInput.replace(/\s+/g, "").trim();
    if (!cleaned || cleaned.length < 10) {
      toast.error("Please enter a valid phone number (at least 10 digits)");
      return;
    }

    setSavingPhone(true);
    try {
      await updateUserProfile({ phone: cleaned });

      // Create a notification confirming phone registration
      await createNotification({
        type: "Update",
        title: "📱 Phone Number Registered!",
        body: `Your phone number (${cleaned}) has been linked to your account. You'll now receive important alerts on this number.`,
        icon: "bell",
        deliveredTo: cleaned,
        deliveryChannel: "phone",
      });

      // Also send an email notification about the phone registration
      await createNotification({
        type: "System",
        title: "🔐 Phone Number Added to Account",
        body: `A phone number (${cleaned}) was just registered to your CollegeCraft account. If this wasn't you, please update your profile immediately.`,
        icon: "mail",
        deliveredTo: email,
        deliveryChannel: "email",
      });

      toast.success("Phone number registered! 📱");
      setShowPhoneModal(false);
      setPhoneInput("");
    } catch (error: any) {
      toast.error(error?.message || "Failed to save phone number");
    } finally {
      setSavingPhone(false);
    }
  };

  const filterTabs: { label: FilterTab; count?: number }[] = [
    { label: "All", count: notifications.length },
    { label: "Unread", count: unreadCount },
    { label: "Recommendation", count: typeCounts["Recommendation"] },
    { label: "Message", count: typeCounts["Message"] },
    { label: "Update", count: typeCounts["Update"] },
    { label: "Reminder", count: typeCounts["Reminder"] },
    { label: "System", count: typeCounts["System"] },
  ];

  return (
    <div className="space-y-6">
      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-start gap-3">
          <div className="size-12 rounded-2xl gradient-brand text-white grid place-items-center shadow-glow">
            <Bell className="size-5" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold">Notifications</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Stay updated with alerts delivered to your registered email &amp; phone.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="px-4 py-2 rounded-xl border border-border text-sm font-medium flex items-center gap-2 hover:bg-accent transition"
            >
              <CheckCheck className="size-4" /> Mark all read
            </button>
          )}
          {notifications.length > 0 && (
            <button
              onClick={() => setShowClearModal(true)}
              className="px-4 py-2 rounded-xl border border-red-200 dark:border-red-900/50 text-red-500 text-sm font-medium flex items-center gap-2 hover:bg-red-50 dark:hover:bg-red-900/20 transition"
            >
              <Trash2 className="size-4" /> Clear all
            </button>
          )}
        </div>
      </div>

      {/* ── Contact Info Banner ────────────────────────────────────────────── */}
      <div className="bg-card rounded-2xl border border-border p-4 shadow-soft">
        <div className="flex flex-wrap items-center gap-4">
          {/* Email */}
          <div className="flex items-center gap-2 text-sm">
            <div className="size-8 rounded-lg bg-violet-500/10 text-violet-500 grid place-items-center">
              <Mail className="size-3.5" />
            </div>
            <div>
              <span className="text-xs text-muted-foreground block">Registered Email</span>
              <span className="font-medium">{email}</span>
            </div>
            <div className="size-5 rounded-full bg-emerald-500/15 text-emerald-500 grid place-items-center ml-1">
              <Check className="size-2.5" />
            </div>
          </div>
          <div className="w-px h-8 bg-border hidden sm:block" />

          {/* Phone */}
          <div className="flex items-center gap-2 text-sm">
            <div className="size-8 rounded-lg bg-emerald-500/10 text-emerald-500 grid place-items-center">
              <Phone className="size-3.5" />
            </div>
            <div>
              <span className="text-xs text-muted-foreground block">Registered Phone</span>
              <span className="font-medium">{hasPhone ? phone : "Not registered"}</span>
            </div>
            {hasPhone ? (
              <div className="size-5 rounded-full bg-emerald-500/15 text-emerald-500 grid place-items-center ml-1">
                <Check className="size-2.5" />
              </div>
            ) : (
              <button
                onClick={() => { setPhoneInput(""); setShowPhoneModal(true); }}
                className="ml-1 px-3 py-1 rounded-lg bg-primary/10 text-primary text-xs font-semibold hover:bg-primary/20 transition flex items-center gap-1"
              >
                <Plus className="size-3" /> Register
              </button>
            )}
          </div>
          <div className="w-px h-8 bg-border hidden sm:block" />

          {/* Unread count */}
          <div className="flex items-center gap-2 text-sm">
            <div className="size-8 rounded-lg bg-amber-500/10 text-amber-500 grid place-items-center">
              <Bell className="size-3.5" />
            </div>
            <div>
              <span className="text-xs text-muted-foreground block">Unread</span>
              <span className="font-bold text-lg leading-none">{unreadCount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Filter Tabs ───────────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-2">
        {filterTabs.map((tab) => (
          <button
            key={tab.label}
            onClick={() => setActiveFilter(tab.label)}
            className={`px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition-all duration-200 ${
              activeFilter === tab.label
                ? "gradient-brand text-white shadow-glow"
                : "border border-border hover:bg-accent"
            }`}
          >
            {tab.label}
            {tab.count !== undefined && tab.count > 0 && (
              <span
                className={`text-xs px-1.5 py-0.5 rounded-full ${
                  activeFilter === tab.label ? "bg-white/20" : "bg-muted"
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Main Content ──────────────────────────────────────────────────── */}
      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        {/* ── Notification List ─────────────────────────────────────────── */}
        <div className="space-y-3">
          {loading ? (
            <div className="bg-card rounded-2xl border border-border p-12 shadow-soft flex flex-col items-center justify-center gap-3">
              <Loader2 className="size-8 text-primary animate-spin" />
              <p className="text-sm text-muted-foreground">Loading notifications...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-card rounded-2xl border border-border p-12 shadow-soft flex flex-col items-center justify-center gap-4">
              <div className="size-20 rounded-full bg-accent grid place-items-center">
                <BellOff className="size-8 text-muted-foreground" />
              </div>
              <div className="text-center">
                <h3 className="font-semibold text-lg">
                  {activeFilter === "Unread" ? "All caught up!" : "No notifications"}
                </h3>
                <p className="text-sm text-muted-foreground mt-1 max-w-sm">
                  {activeFilter === "Unread"
                    ? "You've read all your notifications. Great job staying on top of things! 🎉"
                    : "No notifications in this category yet."}
                </p>
              </div>
            </div>
          ) : (
            <ul className="space-y-3">
              {filtered.map((n) => {
                const Icon = iconMap[n.icon] || Bell;
                const isExpanded = expandedId === n.id;
                return (
                  <li
                    key={n.id}
                    onClick={() => handleNotifClick(n)}
                    className={`bg-card rounded-2xl border p-4 shadow-soft cursor-pointer transition-all duration-200 hover:shadow-md group ${
                      n.unread
                        ? "border-primary/30 bg-primary/[0.03]"
                        : "border-border"
                    }`}
                  >
                    <div className="flex gap-4">
                      <div
                        className={`size-11 rounded-xl grid place-items-center border shrink-0 ${
                          colorMap[n.type] || colorMap.System
                        }`}
                      >
                        <Icon className="size-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold truncate">{n.title}</span>
                              {n.unread && (
                                <span className="size-2 rounded-full bg-primary shrink-0 animate-pulse" />
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
                              {n.body}
                            </p>
                            <div className="flex items-center gap-2 mt-2 flex-wrap">
                              <span
                                className={`text-[10px] px-2 py-0.5 rounded-md font-medium ${
                                  badgeColorMap[n.type] || badgeColorMap.System
                                }`}
                              >
                                {n.type}
                              </span>
                              {/* Delivery channel badge */}
                              {n.deliveredTo && (
                                <span className="text-[10px] px-2 py-0.5 rounded-md bg-muted text-muted-foreground font-medium flex items-center gap-1">
                                  {n.deliveryChannel === "phone" ? (
                                    <Phone className="size-2.5" />
                                  ) : (
                                    <Mail className="size-2.5" />
                                  )}
                                  {n.deliveredTo}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-xs text-muted-foreground whitespace-nowrap flex items-center gap-1">
                              <Clock className="size-3" />
                              {formatTime(n.createdAt)}
                            </span>
                            <button
                              onClick={(e) => handleDelete(n.id, e)}
                              className="size-7 rounded-lg border border-border grid place-items-center opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:border-red-200 hover:text-red-500 dark:hover:bg-red-900/20 transition-all"
                              title="Delete notification"
                            >
                              <X className="size-3" />
                            </button>
                          </div>
                        </div>

                        {/* Expanded Detail */}
                        {isExpanded && (
                          <div className="mt-3 pt-3 border-t border-border space-y-2 animate-in slide-in-from-top-2 duration-200">
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span className="font-medium text-foreground">Delivered to:</span>
                              <span className="flex items-center gap-1">
                                {n.deliveryChannel === "phone" ? (
                                  <Phone className="size-3" />
                                ) : (
                                  <Mail className="size-3" />
                                )}
                                {n.deliveredTo || "—"}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span className="font-medium text-foreground">Channel:</span>
                              <span className="capitalize">{n.deliveryChannel || "email"}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span className="font-medium text-foreground">Status:</span>
                              <span className={`flex items-center gap-1 ${n.unread ? "text-primary" : "text-emerald-500"}`}>
                                {n.unread ? (
                                  <><AlertCircle className="size-3" /> Unread</>
                                ) : (
                                  <><Check className="size-3" /> Read</>
                                )}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* ── Sidebar ───────────────────────────────────────────────────── */}
        <aside className="space-y-4">
          {/* Notification Summary */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-soft">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Notification Summary</h3>
              <span className="text-xs text-muted-foreground">All Time</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { i: Bell, l: "Total", v: notifications.length, c: "bg-violet-500/10 text-violet-500" },
                { i: AlertCircle, l: "Unread", v: unreadCount, c: "bg-rose-500/10 text-rose-500" },
                { i: Mail, l: "By Email", v: notifications.filter(n => n.deliveryChannel === "email").length, c: "bg-emerald-500/10 text-emerald-500" },
                { i: Phone, l: "By Phone", v: notifications.filter(n => n.deliveryChannel === "phone").length, c: "bg-amber-500/10 text-amber-500" },
              ].map((s) => (
                <div key={s.l} className="rounded-xl border border-border p-3">
                  <div className={`size-9 rounded-lg grid place-items-center ${s.c}`}>
                    <s.i className="size-4" />
                  </div>
                  <div className="text-2xl font-bold mt-2">{s.v}</div>
                  <div className="text-xs text-muted-foreground">{s.l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Your Contact Info */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-soft">
            <h3 className="font-semibold mb-3">Your Contact Info</h3>
            <p className="text-xs text-muted-foreground mb-4">
              Notifications are delivered to your registered email &amp; phone number.
            </p>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-accent/50 border border-border">
                <div className="size-9 rounded-lg bg-violet-500/10 text-violet-500 grid place-items-center">
                  <Mail className="size-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-muted-foreground">Email</div>
                  <div className="text-sm font-medium truncate">{email}</div>
                </div>
                <div className="size-6 rounded-full bg-emerald-500/15 text-emerald-500 grid place-items-center">
                  <Check className="size-3" />
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-accent/50 border border-border">
                <div className="size-9 rounded-lg bg-emerald-500/10 text-emerald-500 grid place-items-center">
                  <Phone className="size-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-muted-foreground">Phone</div>
                  <div className="text-sm font-medium truncate">{hasPhone ? phone : "Not registered"}</div>
                </div>
                {hasPhone ? (
                  <button
                    onClick={() => { setPhoneInput(phone); setShowPhoneModal(true); }}
                    className="size-6 rounded-full bg-accent grid place-items-center hover:bg-primary/10 transition"
                    title="Edit phone"
                  >
                    <Edit3 className="size-3 text-muted-foreground" />
                  </button>
                ) : (
                  <button
                    onClick={() => { setPhoneInput(""); setShowPhoneModal(true); }}
                    className="size-6 rounded-full bg-amber-500/15 text-amber-500 grid place-items-center hover:bg-amber-500/30 transition"
                    title="Register phone"
                  >
                    <Plus className="size-3" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-soft">
            <h3 className="font-semibold mb-3">Quick Actions</h3>
            <div className="space-y-2">
              {!hasPhone && (
                <button
                  onClick={() => { setPhoneInput(""); setShowPhoneModal(true); }}
                  className="w-full px-4 py-2.5 rounded-xl gradient-brand text-white text-sm font-medium shadow-glow flex items-center gap-2 hover:opacity-90 transition"
                >
                  <Phone className="size-4" /> Register Phone Number
                </button>
              )}
              <button
                onClick={handleSeedNotifications}
                disabled={seeding}
                className="w-full px-4 py-2.5 rounded-xl border border-border text-sm font-medium flex items-center gap-2 hover:bg-accent transition disabled:opacity-60"
              >
                {seeding ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <RefreshCw className="size-4" />
                )}
                Generate New Notifications
              </button>
              <button
                onClick={handleMarkAllRead}
                disabled={unreadCount === 0}
                className="w-full px-4 py-2.5 rounded-xl border border-border text-sm font-medium flex items-center gap-2 hover:bg-accent transition disabled:opacity-60"
              >
                <CheckCheck className="size-4" /> Mark All as Read
              </button>
            </div>
          </div>

          {/* CTA Banner */}
          <div className="rounded-2xl p-5 gradient-brand text-white shadow-glow">
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="size-5" />
              <h3 className="font-semibold">Never miss an update!</h3>
            </div>
            <p className="text-xs opacity-90 mt-1">
              {hasPhone
                ? "Your email & phone are linked. You'll receive all admission alerts and college updates."
                : "Register your phone number to receive SMS alerts about counselling dates, admission results, and more!"}
            </p>
            {!hasPhone && (
              <button
                onClick={() => { setPhoneInput(""); setShowPhoneModal(true); }}
                className="mt-4 w-full bg-white text-primary py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 hover:bg-white/90 transition"
              >
                <Phone className="size-4" /> Register Phone Number
              </button>
            )}
          </div>
        </aside>
      </div>

      {/* ── Register Phone Number Modal ────────────────────────────────────── */}
      {showPhoneModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowPhoneModal(false)} />
          <div className="relative w-full max-w-md bg-card rounded-2xl border border-border shadow-xl overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 flex items-center justify-between border-b border-border">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-xl gradient-brand text-white grid place-items-center shadow-glow">
                  <Phone className="size-4" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">{hasPhone ? "Update Phone Number" : "Register Phone Number"}</h3>
                  <p className="text-xs text-muted-foreground">Receive notifications via SMS</p>
                </div>
              </div>
              <button onClick={() => setShowPhoneModal(false)} className="size-9 rounded-xl border border-border grid place-items-center hover:bg-accent transition">
                <X className="size-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5">
              <div className="rounded-xl bg-accent/50 border border-border p-4">
                <div className="flex items-center gap-2 text-sm mb-2">
                  <Mail className="size-4 text-violet-500" />
                  <span className="text-muted-foreground">Your email:</span>
                  <span className="font-medium">{email}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Email notifications are already active. Add your phone to get SMS alerts too.
                </p>
              </div>

              <div>
                <label className="text-sm font-medium mb-1.5 block">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <input
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                    autoFocus
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">Enter your phone number with country code (e.g. +91)</p>
              </div>

              <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="size-4 text-amber-500 mt-0.5 shrink-0" />
                  <p className="text-xs text-muted-foreground">
                    Your phone number will be used to send important alerts about admissions, counselling dates, and college updates. You can update or remove it anytime.
                  </p>
                </div>
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  onClick={handleSavePhone}
                  disabled={savingPhone || !phoneInput.trim()}
                  className="flex-1 py-2.5 rounded-xl gradient-brand text-white text-sm font-medium shadow-glow flex items-center justify-center gap-2 disabled:opacity-60 transition hover:opacity-90"
                >
                  {savingPhone ? (
                    <><Loader2 className="size-4 animate-spin" /> Saving...</>
                  ) : (
                    <><Save className="size-4" /> {hasPhone ? "Update Number" : "Register Number"}</>
                  )}
                </button>
                <button
                  onClick={() => setShowPhoneModal(false)}
                  className="px-6 py-2.5 rounded-xl border border-border text-sm font-medium hover:bg-accent transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Clear All Modal ───────────────────────────────────────────────── */}
      {showClearModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowClearModal(false)} />
          <div className="relative w-full max-w-sm bg-card rounded-2xl border border-border shadow-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="size-12 rounded-xl bg-red-500/10 text-red-500 grid place-items-center">
                <Trash2 className="size-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg">Clear All Notifications</h3>
                <p className="text-sm text-muted-foreground">This cannot be undone.</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-6">
              Are you sure you want to delete all {notifications.length} notifications? This action is permanent.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleClearAll}
                className="flex-1 py-2.5 rounded-xl bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition"
              >
                Delete All
              </button>
              <button
                onClick={() => setShowClearModal(false)}
                className="px-6 py-2.5 rounded-xl border border-border text-sm font-medium hover:bg-accent transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
