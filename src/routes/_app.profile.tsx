import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, useCallback } from "react";
import {
  BadgeCheck, MapPin, BookOpen, Wallet, GraduationCap, Sparkles, Target, Activity,
  Star, MessageSquare, Heart, Settings, Loader2, Camera, X, Save, Trash2, Share2,
  Link2, Copy, Check, AlertTriangle, Eye, EyeOff, User as UserIcon, School, Calendar,
  Mail, Phone, Globe, CheckCircle,
} from "lucide-react";
import { seniors, activity } from "@/lib/mock";
import { useColleges } from "@/hooks/useColleges";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { SeniorProfileSettings } from "@/components/SeniorProfileSettings";

export const Route = createFileRoute("/_app/profile")({
  head: () => ({
    meta: [
      { title: "Profile — Edu_Connect" },
      { name: "description", content: "Your student identity, AI profile and college journey at a glance." },
    ],
  }),
  component: Profile,
});

function Profile() {
  const { user, userData, updateUserProfile, uploadProfilePhoto, deleteAccount, logOut } = useAuth();
  const { colleges } = useColleges();

  if (userData?.role === "senior") {
    return <SeniorProfileSettings />;
  }

  const [showEditModal, setShowEditModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const userInitial = userData?.fullName ? userData.fullName[0].toUpperCase() : "A";
  const userFullName = userData?.fullName || "Aspirant";
  const userGrade = userData?.grade || "Class 12";
  const userTargetYear = userData?.targetYear || "2026";
  const userLocation = userData?.location || "Not specified";
  const userSchool = userData?.school || "Not specified";
  const photoURL = userData?.photoURL || user?.photoURL || null;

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

  // Handle photo upload
  const handlePhotoUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file (JPEG, PNG, etc.)");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5MB");
      return;
    }

    setUploadingPhoto(true);
    try {
      await uploadProfilePhoto(file);
      toast.success("Profile photo updated! 📸");
    } catch (error: any) {
      console.error("Photo upload error:", error);
      toast.error(error?.message || "Failed to upload photo. Please try again.");
    } finally {
      setUploadingPhoto(false);
      // Reset file input
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }, [uploadProfilePhoto]);

  return (
    <div className="space-y-6">
      {/* ── Profile Header ──────────────────────────────────────────────────── */}
      <section className="rounded-3xl overflow-hidden border border-border shadow-soft">
        <div className="h-40 gradient-brand relative">
          <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, white 1px, transparent 1px), radial-gradient(circle at 80% 70%, white 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
        </div>
        <div className="bg-card px-6 lg:px-8 pb-6 -mt-12 relative">
          <div className="flex flex-wrap items-end gap-5">
            {/* Profile Photo with Upload */}
            <div className="relative group">
              {photoURL ? (
                <img
                  src={photoURL}
                  alt={userFullName}
                  className="size-28 rounded-3xl border-4 border-card object-cover shadow-glow"
                />
              ) : (
                <div className="size-28 rounded-3xl gradient-brand border-4 border-card grid place-items-center text-white text-4xl font-bold shadow-glow">
                  {userInitial}
                </div>
              )}
              {/* Camera overlay */}
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingPhoto}
                className="absolute inset-0 rounded-3xl bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity grid place-items-center cursor-pointer"
              >
                {uploadingPhoto ? (
                  <Loader2 className="size-6 text-white animate-spin" />
                ) : (
                  <Camera className="size-6 text-white" />
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              {/* Status indicator */}
              <div className="absolute -bottom-1 -right-1 size-6 rounded-full bg-emerald-500 border-2 border-card grid place-items-center">
                <CheckCircle className="size-3.5 text-white" />
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mt-3">
                <h1 className="text-2xl font-bold">{userFullName}</h1>
                <BadgeCheck className="size-5 text-primary" />
              </div>
              <p className="text-muted-foreground text-sm">Aspirant · {userGrade} · Target Year {userTargetYear}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {tags.map(t => (
                  <span key={t} className="text-xs px-2.5 py-1 rounded-full bg-accent text-primary font-medium">{t}</span>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowEditModal(true)}
                className="px-4 py-2 rounded-xl border border-border text-sm font-medium flex items-center gap-2 hover:bg-accent transition"
              >
                <Settings className="size-4" /> Edit Profile
              </button>
              <button
                onClick={() => setShowShareModal(true)}
                className="px-4 py-2 rounded-xl gradient-brand text-white text-sm font-medium shadow-glow flex items-center gap-2 hover:opacity-90 transition"
              >
                <Share2 className="size-4" /> Share Profile
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Main Grid ───────────────────────────────────────────────────────── */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* College Readiness Score */}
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

        {/* AI Student Profile */}
        <section className="bg-card rounded-2xl border border-border p-6 shadow-soft lg:col-span-2">
          <h2 className="font-semibold text-lg flex items-center gap-2"><Sparkles className="size-4 text-primary" /> AI Student Profile</h2>
          <p className="text-sm text-muted-foreground mt-1">Your interests, preferences and persona — distilled.</p>
          <div className="mt-4 grid sm:grid-cols-2 gap-3">
            {[
              { i: BookOpen, l: "Interested In", v: interestedIn },
              { i: MapPin, l: "Preferred Location", v: preferredLocation },
              { i: GraduationCap, l: "Target Exam / Year", v: `${userGrade} (${userTargetYear})` },
              { i: Wallet, l: "Budget", v: budget },
            ].map(c => (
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

        {/* Dream College Tracker */}
        <section className="bg-card rounded-2xl border border-border p-6 shadow-soft lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-lg flex items-center gap-2"><Target className="size-4 text-primary" /> Dream College Tracker</h2>
            <button className="text-sm text-primary font-medium">Manage</button>
          </div>
          <div className="space-y-3">
            {colleges.slice(0, 3).map((c, i) => (
              <div key={c.id} className="flex items-center gap-4">
                <div className="size-10 rounded-lg gradient-brand grid place-items-center text-white text-xs font-bold">{i + 1}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between text-sm"><span className="font-medium truncate">{c.name}</span><span className="font-semibold">{c.match}%</span></div>
                  <div className="h-1.5 rounded-full bg-muted mt-1.5"><div className="h-full rounded-full gradient-brand" style={{ width: `${c.match}%` }} /></div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Connected Seniors */}
        <section className="bg-card rounded-2xl border border-border p-6 shadow-soft">
          <div className="flex items-center justify-between mb-4"><h2 className="font-semibold flex items-center gap-2"><MessageSquare className="size-4 text-primary" /> Connected Seniors</h2><span className="text-xs text-muted-foreground">{seniors.length} total</span></div>
          <ul className="space-y-3">
            {seniors.slice(0, 3).map(s => (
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

        {/* Top College Matches */}
        <section className="bg-card rounded-2xl border border-border p-6 shadow-soft lg:col-span-2">
          <h2 className="font-semibold mb-4 flex items-center gap-2"><Heart className="size-4 text-primary" /> Top College Matches</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            {colleges.slice(0, 3).map(c => (
              <div key={c.id} className="rounded-xl border border-border p-4">
                <div className="h-20 rounded-lg gradient-brand mb-3" />
                <div className="font-semibold text-sm">{c.name}</div>
                <div className="text-xs text-muted-foreground">{c.location}</div>
                <div className="mt-2 text-xs font-semibold text-primary">{c.match}% match</div>
              </div>
            ))}
          </div>
        </section>

        {/* Preference Snapshot */}
        <section className="bg-card rounded-2xl border border-border p-6 shadow-soft">
          <h2 className="font-semibold mb-4 flex items-center gap-2"><Sparkles className="size-4 text-primary" /> Preference Snapshot</h2>
          <ul className="space-y-3 text-sm">
            {preferenceSnapshot.map(([k, v]) => (
              <li key={k} className="flex justify-between border-b border-border pb-2 last:border-0 last:pb-0"><span className="text-muted-foreground">{k}</span><span className="font-medium">{v}</span></li>
            ))}
          </ul>
        </section>

        {/* Recent Activity */}
        <section className="bg-card rounded-2xl border border-border p-6 shadow-soft lg:col-span-3">
          <div className="flex items-center justify-between mb-4"><h2 className="font-semibold flex items-center gap-2"><Activity className="size-4 text-primary" /> Recent Activity</h2><button className="text-sm text-primary">View All</button></div>
          <ul className="divide-y divide-border">
            {activity.map(a => (
              <li key={a.id} className="py-3 flex items-center gap-3 text-sm">
                <div className="size-9 rounded-lg bg-muted grid place-items-center"><Activity className="size-4 text-muted-foreground" /></div>
                <div className="flex-1">{a.label}</div>
                <span className="text-xs px-2 py-0.5 rounded-md bg-accent text-primary font-medium">{a.tag}</span>
                <span className="text-xs text-muted-foreground">{a.time}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Danger Zone */}
        <section className="bg-card rounded-2xl border border-destructive/30 p-6 shadow-soft lg:col-span-3">
          <h2 className="font-semibold mb-2 flex items-center gap-2 text-destructive"><AlertTriangle className="size-4" /> Danger Zone</h2>
          <p className="text-sm text-muted-foreground mb-4">Permanently delete your account and all associated data. This action cannot be undone.</p>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="px-4 py-2 rounded-xl border border-destructive/30 text-destructive text-sm font-medium hover:bg-destructive/10 transition flex items-center gap-2"
          >
            <Trash2 className="size-4" /> Delete My Account
          </button>
        </section>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* MODALS                                                               */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}

      {showEditModal && (
        <EditProfileModal
          userData={userData}
          photoURL={photoURL}
          onClose={() => setShowEditModal(false)}
          onSave={async (data) => {
            await updateUserProfile(data);
            setShowEditModal(false);
          }}
          onPhotoClick={() => fileInputRef.current?.click()}
          uploadingPhoto={uploadingPhoto}
        />
      )}

      {showShareModal && (
        <ShareProfileModal
          userData={userData}
          userFullName={userFullName}
          photoURL={photoURL}
          onClose={() => setShowShareModal(false)}
        />
      )}

      {showDeleteModal && (
        <DeleteAccountModal
          onClose={() => setShowDeleteModal(false)}
          onDelete={deleteAccount}
        />
      )}
    </div>
  );
}


// ═════════════════════════════════════════════════════════════════════════════
// EDIT PROFILE MODAL
// ═════════════════════════════════════════════════════════════════════════════
function EditProfileModal({
  userData, photoURL, onClose, onSave, onPhotoClick, uploadingPhoto,
}: {
  userData: any;
  photoURL: string | null;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
  onPhotoClick: () => void;
  uploadingPhoto: boolean;
}) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: userData?.fullName || "",
    location: userData?.location || "",
    school: userData?.school || "",
    grade: userData?.grade || "Class 12",
    targetYear: userData?.targetYear || "2026",
    phone: userData?.phone || "",
    bio: userData?.bio || "",
    collegeType: userData?.collegeType || "",
  });

  const update = (key: string, val: string) => setForm(p => ({ ...p, [key]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim()) {
      toast.error("Name is required");
      return;
    }
    setSaving(true);
    try {
      await onSave(form);
      toast.success("Profile updated successfully! ✨");
    } catch (error: any) {
      toast.error(error?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const userInitial = form.fullName ? form.fullName[0].toUpperCase() : "A";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-card rounded-2xl border border-border shadow-xl">
        {/* Header */}
        <div className="sticky top-0 bg-card/95 backdrop-blur-sm border-b border-border px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
          <div>
            <h3 className="font-bold text-lg">Edit Profile</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Update your personal information and preferences</p>
          </div>
          <button onClick={onClose} className="size-9 rounded-xl border border-border grid place-items-center hover:bg-accent transition">
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Photo section */}
          <div className="flex items-center gap-5">
            <div className="relative group cursor-pointer" onClick={onPhotoClick}>
              {photoURL ? (
                <img src={photoURL} alt="Profile" className="size-20 rounded-2xl object-cover border-2 border-border" />
              ) : (
                <div className="size-20 rounded-2xl gradient-brand grid place-items-center text-white text-2xl font-bold">{userInitial}</div>
              )}
              <div className="absolute inset-0 rounded-2xl bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity grid place-items-center">
                {uploadingPhoto ? <Loader2 className="size-5 text-white animate-spin" /> : <Camera className="size-5 text-white" />}
              </div>
            </div>
            <div>
              <button type="button" onClick={onPhotoClick} className="text-sm font-medium text-primary hover:underline">
                {uploadingPhoto ? "Uploading..." : "Change Photo"}
              </button>
              <p className="text-xs text-muted-foreground mt-1">JPG, PNG or GIF. Max 5MB.</p>
            </div>
          </div>

          {/* Full Name */}
          <div>
            <label className="text-sm font-medium mb-1.5 block">Full Name <span className="text-destructive">*</span></label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => update("fullName", e.target.value)}
                placeholder="Your full name"
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
              />
            </div>
          </div>

          {/* Two-column grid */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Location</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <input type="text" value={form.location} onChange={(e) => update("location", e.target.value)} placeholder="City, State" className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">School / Coaching</label>
              <div className="relative">
                <School className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <input type="text" value={form.school} onChange={(e) => update("school", e.target.value)} placeholder="School name" className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Grade / Class</label>
              <div className="relative">
                <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <select value={form.grade} onChange={(e) => update("grade", e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition appearance-none">
                  <option value="Class 10">Class 10</option>
                  <option value="Class 11">Class 11</option>
                  <option value="Class 12">Class 12</option>
                  <option value="12th Passed">12th Passed</option>
                  <option value="Dropper">Dropper</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Target Year</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <select value={form.targetYear} onChange={(e) => update("targetYear", e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition appearance-none">
                  <option value="2025">2025</option>
                  <option value="2026">2026</option>
                  <option value="2027">2027</option>
                  <option value="2028">2028</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <input type="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+91 98765 43210" className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">College Preference</label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <select value={form.collegeType} onChange={(e) => update("collegeType", e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition appearance-none">
                  <option value="">Select...</option>
                  <option value="Government">Government</option>
                  <option value="Private">Private</option>
                  <option value="Both">Both (Govt + Private)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Bio */}
          <div>
            <label className="text-sm font-medium mb-1.5 block">Bio</label>
            <textarea
              value={form.bio}
              onChange={(e) => update("bio", e.target.value)}
              placeholder="Tell us about yourself, your goals, and what you're looking for..."
              rows={3}
              maxLength={300}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition resize-none"
            />
            <div className="text-xs text-muted-foreground text-right mt-1">{form.bio.length}/300</div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl gradient-brand text-white text-sm font-medium shadow-glow flex items-center justify-center gap-2 disabled:opacity-60 transition"
            >
              {saving ? (<><Loader2 className="size-4 animate-spin" /> Saving...</>) : (<><Save className="size-4" /> Save Changes</>)}
            </button>
            <button type="button" onClick={onClose} className="px-6 py-2.5 rounded-xl border border-border text-sm font-medium hover:bg-accent transition">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


// ═════════════════════════════════════════════════════════════════════════════
// SHARE PROFILE MODAL
// ═════════════════════════════════════════════════════════════════════════════
function ShareProfileModal({
  userData, userFullName, photoURL, onClose,
}: {
  userData: any;
  userFullName: string;
  photoURL: string | null;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const profileUrl = `${window.location.origin}/profile/${userData?.uid || ""}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(profileUrl).then(() => {
      setCopied(true);
      toast.success("Profile link copied!");
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleShareNative = () => {
    if (navigator.share) {
      navigator.share({
        title: `${userFullName} — CollegeCraft Profile`,
        text: `Check out ${userFullName}'s profile on CollegeCraft!`,
        url: profileUrl,
      }).catch(() => {});
    } else {
      handleCopy();
    }
  };

  const shareText = encodeURIComponent(`Check out ${userFullName}'s profile on CollegeCraft! ${profileUrl}`);

  const userInitial = userFullName ? userFullName[0].toUpperCase() : "A";
  const userGrade = userData?.grade || "Class 12";
  const userTargetYear = userData?.targetYear || "2026";
  const userLocation = userData?.location || "Not specified";
  const stream = (userData?.interests || []).includes("Engineering") ? "Engineering" : (userData?.interests || []).includes("Medical") ? "Medical" : "Science";
  const interests = userData?.interests?.slice(0, 3)?.join(", ") || "Not specified";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-card rounded-2xl border border-border shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-border">
          <h3 className="font-bold text-lg">Share Your Profile</h3>
          <button onClick={onClose} className="size-9 rounded-xl border border-border grid place-items-center hover:bg-accent transition">
            <X className="size-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Profile Card Preview */}
          <div className="rounded-2xl border border-border overflow-hidden shadow-soft">
            <div className="h-20 gradient-brand relative">
              <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 30% 30%, white 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
            </div>
            <div className="bg-card px-4 pb-4 -mt-8 relative">
              <div className="flex items-end gap-3">
                {photoURL ? (
                  <img src={photoURL} alt={userFullName} className="size-16 rounded-2xl border-3 border-card object-cover" />
                ) : (
                  <div className="size-16 rounded-2xl gradient-brand border-3 border-card grid place-items-center text-white text-xl font-bold">{userInitial}</div>
                )}
                <div className="pb-1">
                  <div className="font-bold flex items-center gap-1">{userFullName} <BadgeCheck className="size-4 text-primary" /></div>
                  <div className="text-xs text-muted-foreground">{userGrade} · Target {userTargetYear}</div>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {[
                  ["Stream", stream],
                  ["Location", userLocation],
                  ["Interests", interests],
                ].map(([label, value]) => (
                  <div key={label} className="text-center rounded-lg bg-accent/50 py-2 px-1">
                    <div className="text-[10px] text-muted-foreground">{label}</div>
                    <div className="text-xs font-semibold mt-0.5 truncate">{value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Copy Link */}
          <div>
            <label className="text-sm font-medium mb-1.5 block">Profile Link</label>
            <div className="flex gap-2">
              <div className="flex-1 flex items-center gap-2 px-3 py-2.5 rounded-xl border border-border bg-muted/50 text-sm">
                <Link2 className="size-4 text-muted-foreground shrink-0" />
                <span className="truncate text-muted-foreground">{profileUrl}</span>
              </div>
              <button
                onClick={handleCopy}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 transition ${
                  copied
                    ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                    : "border border-border hover:bg-accent"
                }`}
              >
                {copied ? <><Check className="size-4" /> Copied!</> : <><Copy className="size-4" /> Copy</>}
              </button>
            </div>
          </div>

          {/* Share Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleShareNative}
              className="py-2.5 rounded-xl gradient-brand text-white text-sm font-medium flex items-center justify-center gap-2 shadow-glow hover:opacity-90 transition"
            >
              <Share2 className="size-4" /> Share
            </button>
            <a
              href={`https://wa.me/?text=${shareText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 rounded-xl bg-[#25D366] text-white text-sm font-medium flex items-center justify-center gap-2 hover:opacity-90 transition"
            >
              <svg className="size-4" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}


// ═════════════════════════════════════════════════════════════════════════════
// DELETE ACCOUNT MODAL
// ═════════════════════════════════════════════════════════════════════════════
function DeleteAccountModal({
  onClose, onDelete,
}: {
  onClose: () => void;
  onDelete: (password: string) => Promise<void>;
}) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  const canDelete = confirmText === "DELETE" && password.length > 0;

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canDelete) return;

    setDeleting(true);
    try {
      await onDelete(password);
      toast.success("Account deleted. Goodbye! 👋");
      // Redirect will happen automatically via auth state change
    } catch (error: any) {
      console.error("Delete error:", error);
      if (error?.code === "auth/wrong-password" || error?.code === "auth/invalid-credential") {
        toast.error("Incorrect password. Please try again.");
      } else {
        toast.error(error?.message || "Failed to delete account.");
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-card rounded-2xl border border-border shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-destructive/20 bg-destructive/5">
          <div className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="size-5" />
            <h3 className="font-bold text-lg">Delete Account</h3>
          </div>
          <button onClick={onClose} className="size-9 rounded-xl border border-border grid place-items-center hover:bg-accent transition">
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleDelete} className="p-6 space-y-5">
          <div className="rounded-xl bg-destructive/10 border border-destructive/20 p-4 text-sm space-y-2">
            <p className="font-semibold text-destructive">⚠️ This action is permanent and irreversible!</p>
            <ul className="text-muted-foreground space-y-1 list-disc list-inside">
              <li>Your profile and all saved data will be deleted</li>
              <li>Your saved colleges and preferences will be lost</li>
              <li>Your chat history with seniors will be erased</li>
              <li>Your profile photo will be removed</li>
            </ul>
          </div>

          {/* Confirm text */}
          <div>
            <label className="text-sm font-medium mb-1.5 block">
              Type <span className="font-mono bg-muted px-1.5 py-0.5 rounded text-destructive">DELETE</span> to confirm
            </label>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="Type DELETE here"
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-destructive/30 focus:border-destructive transition"
            />
          </div>

          {/* Password */}
          <div>
            <label className="text-sm font-medium mb-1.5 block">Enter your password to confirm</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your account password"
                required
                className="w-full px-4 pr-12 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-destructive/30 focus:border-destructive transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={!canDelete || deleting}
              className="flex-1 py-2.5 rounded-xl bg-destructive text-white text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-40 hover:bg-destructive/90 transition"
            >
              {deleting ? (<><Loader2 className="size-4 animate-spin" /> Deleting...</>) : (<><Trash2 className="size-4" /> Permanently Delete</>)}
            </button>
            <button type="button" onClick={onClose} className="px-6 py-2.5 rounded-xl border border-border text-sm font-medium hover:bg-accent transition">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
