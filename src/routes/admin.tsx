import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  writeBatch,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { College } from "@/hooks/useColleges";
import { collegeData } from "@/lib/collegeData";
import { toast } from "sonner";
import {
  Shield,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  Building2,
  Star,
  MapPin,
  IndianRupee,
  TrendingUp,
  Award,
  Tag,
  X,
  Save,
  Loader2,
  Eye,
  EyeOff,
  Lock,
  Database,
  Upload,
  Mail,
} from "lucide-react";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Panel — CollegeCraft" },
      {
        name: "description",
        content: "Admin panel to manage college data in CollegeCraft.",
      },
    ],
  }),
  component: AdminPage,
});

// ── Hardcoded admin credentials ──────────────────────────────────────────────
const ADMIN_EMAIL = "admin@collegecraft.com";
const ADMIN_PASSWORD = "CollegeCraft@2026";

// ── Empty college template ───────────────────────────────────────────────────
const emptyCollege: Omit<College, "id"> = {
  name: "",
  location: "",
  match: 85,
  package: "",
  placement: "",
  fees: "",
  rank: "",
  tags: [],
  rating: 4.5,
  type: "Autonomous",
};

function AdminPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Check if admin was previously logged in this session
  useEffect(() => {
    const adminSession = sessionStorage.getItem("collegecraft_admin");
    if (adminSession === "true") {
      setIsLoggedIn(true);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError("");

    // Simulate a short delay for realism
    setTimeout(() => {
      if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        setIsLoggedIn(true);
        sessionStorage.setItem("collegecraft_admin", "true");
        toast.success("Welcome, Admin!");
      } else {
        setLoginError("Invalid email or password. Please try again.");
      }
      setLoginLoading(false);
    }, 600);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    sessionStorage.removeItem("collegecraft_admin");
    setEmail("");
    setPassword("");
    toast.success("Logged out successfully.");
  };

  if (!isLoggedIn) {
    return <AdminLogin
      email={email}
      setEmail={setEmail}
      password={password}
      setPassword={setPassword}
      showPassword={showPassword}
      setShowPassword={setShowPassword}
      loginLoading={loginLoading}
      loginError={loginError}
      onSubmit={handleLogin}
    />;
  }

  return <AdminDashboard onLogout={handleLogout} />;
}

// ═══════════════════════════════════════════════════════════════════════════════
// LOGIN SCREEN
// ═══════════════════════════════════════════════════════════════════════════════
function AdminLogin({
  email, setEmail, password, setPassword,
  showPassword, setShowPassword,
  loginLoading, loginError, onSubmit,
}: {
  email: string; setEmail: (v: string) => void;
  password: string; setPassword: (v: string) => void;
  showPassword: boolean; setShowPassword: (v: boolean) => void;
  loginLoading: boolean; loginError: string;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden px-4">
      {/* Decorative background blobs */}
      <div className="absolute top-0 left-0 w-[600px] h-[600px] rounded-full bg-violet-500/5 blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-purple-500/5 blur-3xl translate-x-1/2 translate-y-1/2" />

      <div className="w-full max-w-md relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="size-16 rounded-2xl gradient-brand mx-auto grid place-items-center shadow-glow mb-4">
            <Shield className="size-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Admin Panel</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Sign in to manage CollegeCraft data
          </p>
        </div>

        {/* Login Card */}
        <form onSubmit={onSubmit} className="bg-card rounded-2xl border border-border p-6 shadow-soft space-y-5">
          {loginError && (
            <div className="text-sm text-destructive bg-destructive/10 rounded-xl px-4 py-3 flex items-center gap-2">
              <X className="size-4 shrink-0" />
              {loginError}
            </div>
          )}

          <div>
            <label htmlFor="admin-email" className="text-sm font-medium mb-1.5 block">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@collegecraft.com"
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-password" className="text-sm font-medium mb-1.5 block">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="w-full pl-10 pr-12 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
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

          <button
            type="submit"
            disabled={loginLoading}
            className="w-full py-2.5 rounded-xl gradient-brand text-white text-sm font-medium shadow-glow flex items-center justify-center gap-2 disabled:opacity-60 transition"
          >
            {loginLoading ? (
              <><Loader2 className="size-4 animate-spin" /> Signing in...</>
            ) : (
              <><Shield className="size-4" /> Sign In as Admin</>
            )}
          </button>
        </form>

        <p className="text-center text-xs text-muted-foreground mt-4">
          This is a restricted area. Only authorized admins can access this panel.
        </p>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ADMIN DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════════
function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCollege, setEditingCollege] = useState<College | null>(null);
  const [formData, setFormData] = useState<Omit<College, "id">>(emptyCollege);
  const [saving, setSaving] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  // ── Real-time Firestore subscription ──────────────────────────────────────
  useEffect(() => {
    const q = query(collection(db, "colleges"), orderBy("name"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as College[];
        setColleges(data);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching colleges:", error);
        toast.error("Failed to load colleges.");
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  // ── Form handlers ─────────────────────────────────────────────────────────
  const openAddForm = () => {
    setEditingCollege(null);
    setFormData({ ...emptyCollege });
    setTagInput("");
    setShowForm(true);
  };

  const openEditForm = (college: College) => {
    setEditingCollege(college);
    const { id, ...rest } = college;
    setFormData({ ...rest });
    setTagInput("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingCollege(null);
    setFormData({ ...emptyCollege });
    setTagInput("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.location.trim()) {
      toast.error("College name and location are required.");
      return;
    }

    setSaving(true);
    try {
      if (editingCollege) {
        // Update existing
        await updateDoc(doc(db, "colleges", editingCollege.id), {
          ...formData,
          updatedAt: new Date().toISOString(),
        });
        toast.success(`"${formData.name}" updated successfully!`);
      } else {
        // Add new
        await addDoc(collection(db, "colleges"), {
          ...formData,
          createdAt: new Date().toISOString(),
        });
        toast.success(`"${formData.name}" added successfully!`);
      }
      closeForm();
    } catch (error: any) {
      console.error("Error saving college:", error);
      toast.error(error?.message || "Failed to save college.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (college: College) => {
    try {
      await deleteDoc(doc(db, "colleges", college.id));
      toast.success(`"${college.name}" deleted.`);
      setDeleteConfirm(null);
    } catch (error: any) {
      console.error("Error deleting college:", error);
      toast.error(error?.message || "Failed to delete college.");
    }
  };

  const addTag = () => {
    const tag = tagInput.trim();
    if (tag && !formData.tags.includes(tag)) {
      setFormData((prev) => ({ ...prev, tags: [...prev.tags, tag] }));
      setTagInput("");
    }
  };

  const removeTag = (tag: string) => {
    setFormData((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tag) }));
  };

  // ── Bulk seed Tamil Nadu colleges ──────────────────────────────────────────
  const handleSeedColleges = async () => {
    if (colleges.length > 0) {
      const confirmed = window.confirm(
        `You already have ${colleges.length} colleges. This will add ${collegeData.length} Tamil Nadu colleges. Continue?`
      );
      if (!confirmed) return;
    }

    setSeeding(true);
    try {
      // Firestore batch writes (max 500 per batch)
      const batchSize = 450;
      let added = 0;

      for (let i = 0; i < collegeData.length; i += batchSize) {
        const batch = writeBatch(db);
        const chunk = collegeData.slice(i, i + batchSize);

        for (const college of chunk) {
          const docRef = doc(collection(db, "colleges"));
          batch.set(docRef, {
            ...college,
            createdAt: new Date().toISOString(),
          });
        }

        await batch.commit();
        added += chunk.length;
      }

      toast.success(`✅ Successfully added ${added} Tamil Nadu colleges!`);
    } catch (error: any) {
      console.error("Error seeding colleges:", error);
      toast.error(error?.message || "Failed to seed colleges. Check Firestore rules.");
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* ── Top Bar ─────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl gradient-brand grid place-items-center">
              <Shield className="size-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-none">CollegeCraft Admin</h1>
              <p className="text-[11px] text-muted-foreground">Manage college data</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-medium">Admin</div>
              <div className="text-[11px] text-muted-foreground">{ADMIN_EMAIL}</div>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-accent transition"
            >
              <LogOut className="size-4" /> Logout
            </button>
          </div>
        </div>
      </header>

      {/* ── Main Content ────────────────────────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Colleges", value: colleges.length, icon: Building2, color: "bg-violet-100 text-violet-600" },
            { label: "Government", value: colleges.filter((c) => c.type === "Government").length, icon: Award, color: "bg-emerald-100 text-emerald-600" },
            { label: "Autonomous", value: colleges.filter((c) => c.type === "Autonomous").length, icon: Star, color: "bg-amber-100 text-amber-600" },
            { label: "Deemed", value: colleges.filter((c) => c.type === "Deemed").length, icon: TrendingUp, color: "bg-sky-100 text-sky-600" },
          ].map((stat) => (
            <div key={stat.label} className="bg-card rounded-2xl p-5 border border-border shadow-soft">
              <div className="flex items-center gap-3">
                <div className={`size-11 rounded-xl grid place-items-center ${stat.color}`}>
                  <stat.icon className="size-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <div className="text-xs text-muted-foreground">{stat.label}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Header + Add button */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold">College Management</h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Add, edit, or remove colleges. Changes reflect instantly on junior pages.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleSeedColleges}
              disabled={seeding}
              className="px-5 py-2.5 rounded-xl border-2 border-emerald-500/30 bg-emerald-50 text-emerald-700 text-sm font-medium flex items-center gap-2 hover:bg-emerald-100 disabled:opacity-60 transition"
            >
              {seeding ? (
                <><Loader2 className="size-4 animate-spin" /> Seeding...</>
              ) : (
                <><Database className="size-4" /> Seed TN Colleges ({collegeData.length})</>
              )}
            </button>
            <button
              onClick={openAddForm}
              className="px-5 py-2.5 rounded-xl gradient-brand text-white text-sm font-medium shadow-glow flex items-center gap-2 hover:opacity-90 transition"
            >
              <Plus className="size-4" /> Add College
            </button>
          </div>
        </div>

        {/* ── College List ──────────────────────────────────────────────────── */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="size-8 animate-spin text-primary" />
          </div>
        ) : colleges.length === 0 ? (
          <div className="bg-card rounded-2xl border border-border p-12 text-center shadow-soft">
            <div className="size-20 rounded-full bg-accent mx-auto grid place-items-center mb-4">
              <Building2 className="size-10 text-primary" />
            </div>
            <h3 className="text-lg font-semibold">No colleges added yet</h3>
            <p className="text-sm text-muted-foreground mt-1 mb-6">
              Start by adding your first college. It will instantly appear on all junior pages.
            </p>
            <button
              onClick={openAddForm}
              className="px-5 py-2.5 rounded-xl gradient-brand text-white text-sm font-medium shadow-glow inline-flex items-center gap-2"
            >
              <Plus className="size-4" /> Add Your First College
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {colleges.map((college) => (
              <div
                key={college.id}
                className="bg-card rounded-2xl border border-border p-5 shadow-soft hover:border-primary/20 transition"
              >
                <div className="flex gap-4 items-center">
                  {/* College avatar */}
                  <div className="size-14 rounded-xl gradient-brand grid place-items-center text-white font-bold text-lg shrink-0">
                    {college.name
                      .split(" ")
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join("")}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-lg">{college.name}</h3>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-accent text-primary">
                        {college.type}
                      </span>
                    </div>
                    <div className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                      <MapPin className="size-3.5" /> {college.location}
                    </div>
                    <div className="flex flex-wrap gap-3 mt-2 text-xs">
                      <span className="flex items-center gap-1">
                        <Star className="size-3 text-amber-500 fill-amber-500" /> {college.rating}
                      </span>
                      <span className="flex items-center gap-1">
                        <IndianRupee className="size-3" /> {college.fees}
                      </span>
                      <span className="flex items-center gap-1">
                        <TrendingUp className="size-3" /> {college.placement}
                      </span>
                      <span>Avg: {college.package}</span>
                      <span>Rank: {college.rank}</span>
                      <span>Match: {college.match}%</span>
                    </div>
                    {college.tags.length > 0 && (
                      <div className="flex gap-1.5 mt-2">
                        {college.tags.map((t) => (
                          <span
                            key={t}
                            className="text-[10px] px-2 py-0.5 rounded-md bg-muted text-muted-foreground"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => openEditForm(college)}
                      className="size-10 rounded-xl border border-border grid place-items-center hover:bg-accent hover:border-primary/30 transition"
                      title="Edit"
                    >
                      <Pencil className="size-4 text-primary" />
                    </button>
                    {deleteConfirm === college.id ? (
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleDelete(college)}
                          className="px-3 py-2 rounded-xl bg-destructive text-white text-xs font-medium hover:opacity-90 transition"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(null)}
                          className="px-3 py-2 rounded-xl border border-border text-xs font-medium hover:bg-accent transition"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirm(college.id)}
                        className="size-10 rounded-xl border border-border grid place-items-center hover:bg-destructive/10 hover:border-destructive/30 transition"
                        title="Delete"
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ── Add/Edit Modal ──────────────────────────────────────────────────── */}
      {showForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={closeForm}
          />

          {/* Modal */}
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-card rounded-2xl border border-border shadow-xl">
            {/* Modal Header */}
            <div className="sticky top-0 bg-card/95 backdrop-blur-sm border-b border-border px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
              <div>
                <h3 className="font-bold text-lg">
                  {editingCollege ? "Edit College" : "Add New College"}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {editingCollege
                    ? "Update the college details below."
                    : "Fill in the college details. It will appear on all junior pages instantly."}
                </p>
              </div>
              <button
                onClick={closeForm}
                className="size-9 rounded-xl border border-border grid place-items-center hover:bg-accent transition"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSave} className="p-6 space-y-5">
              {/* College Name */}
              <div>
                <label className="text-sm font-medium mb-1.5 block">
                  College Name <span className="text-destructive">*</span>
                </label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="e.g., PSG College of Technology"
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                  />
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="text-sm font-medium mb-1.5 block">
                  Location <span className="text-destructive">*</span>
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, location: e.target.value }))
                    }
                    placeholder="e.g., Coimbatore, Tamil Nadu"
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                  />
                </div>
              </div>

              {/* Two-column grid */}
              <div className="grid grid-cols-2 gap-4">
                {/* College Type */}
                <div>
                  <label className="text-sm font-medium mb-1.5 block">College Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, type: e.target.value }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                  >
                    <option value="Government">Government</option>
                    <option value="Autonomous">Autonomous</option>
                    <option value="Deemed">Deemed</option>
                    <option value="Private">Private</option>
                    <option value="Government Aided">Government Aided</option>
                  </select>
                </div>

                {/* Rating */}
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Rating (out of 5)</label>
                  <div className="relative">
                    <Star className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-amber-500" />
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="5"
                      value={formData.rating}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          rating: parseFloat(e.target.value) || 0,
                        }))
                      }
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                    />
                  </div>
                </div>

                {/* Match % */}
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Match % (for juniors)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.match}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        match: parseInt(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                  />
                </div>

                {/* NIRF Rank */}
                <div>
                  <label className="text-sm font-medium mb-1.5 block">NIRF Rank</label>
                  <div className="relative">
                    <Award className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={formData.rank}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, rank: e.target.value }))
                      }
                      placeholder="e.g., 251-300"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                    />
                  </div>
                </div>

                {/* Avg Package */}
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Average Package</label>
                  <div className="relative">
                    <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={formData.package}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, package: e.target.value }))
                      }
                      placeholder="e.g., ₹8.5 LPA"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                    />
                  </div>
                </div>

                {/* Placement Rate */}
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Placement Rate</label>
                  <div className="relative">
                    <TrendingUp className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={formData.placement}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, placement: e.target.value }))
                      }
                      placeholder="e.g., 91%"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                    />
                  </div>
                </div>

                {/* Fees */}
                <div className="col-span-2">
                  <label className="text-sm font-medium mb-1.5 block">Fees (1st Year)</label>
                  <div className="relative">
                    <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={formData.fees}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, fees: e.target.value }))
                      }
                      placeholder="e.g., ₹1.72 L"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                    />
                  </div>
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="text-sm font-medium mb-1.5 block">
                  Tags
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addTag();
                        }
                      }}
                      placeholder="e.g., AICTE Approved"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={addTag}
                    className="px-4 py-2.5 rounded-xl border border-border text-sm font-medium hover:bg-accent transition"
                  >
                    Add
                  </button>
                </div>
                {formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs px-2.5 py-1 rounded-lg bg-accent text-primary font-medium flex items-center gap-1.5"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          className="hover:text-destructive transition"
                        >
                          <X className="size-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit */}
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl gradient-brand text-white text-sm font-medium shadow-glow flex items-center justify-center gap-2 disabled:opacity-60 transition"
                >
                  {saving ? (
                    <><Loader2 className="size-4 animate-spin" /> Saving...</>
                  ) : (
                    <><Save className="size-4" /> {editingCollege ? "Update College" : "Add College"}</>
                  )}
                </button>
                <button
                  type="button"
                  onClick={closeForm}
                  className="px-6 py-2.5 rounded-xl border border-border text-sm font-medium hover:bg-accent transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
