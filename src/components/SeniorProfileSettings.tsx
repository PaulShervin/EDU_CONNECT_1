import { useState, useRef, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import {
  Camera, Save, Loader2, User as UserIcon, BookOpen, MapPin, Building,
  GraduationCap, Clock, Zap, MessageSquare, Phone, CheckCircle, ShieldCheck
} from "lucide-react";

export function SeniorProfileSettings() {
  const { user, userData, updateUserProfile, uploadProfilePhoto } = useAuth();

  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const photoURL = userData?.photoURL || user?.photoURL || null;
  const userInitial = userData?.fullName ? userData.fullName[0].toUpperCase() : "S";

  const [form, setForm] = useState({
    fullName: userData?.fullName || "",
    bio: userData?.bio || "",
    college: userData?.college || "",
    branch: userData?.branch || "",
    year: userData?.year || "",
    city: userData?.city || "",
    hostel: userData?.hostel || "Day Scholar",
    topics: userData?.topics?.join(", ") || "",
    availableHours: userData?.availableHours || "Flexible",
    responseTime: userData?.responseTime || "A few hours",
    maxQueriesPerWeek: userData?.maxQueriesPerWeek || "10",
    phone: userData?.phone || "",
  });

  const update = (key: string, val: string) => setForm(p => ({ ...p, [key]: val }));

  const handlePhotoUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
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
      toast.error(error?.message || "Failed to upload photo");
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }, [uploadProfilePhoto]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.college.trim()) {
      toast.error("Name and College are required");
      return;
    }
    setSaving(true);
    try {
      const topicsArray = form.topics.split(",").map(t => t.trim()).filter(Boolean);
      await updateUserProfile({
        ...form,
        topics: topicsArray,
      });
      toast.success("Senior profile updated! ✨");
    } catch (error: any) {
      toast.error(error?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="bg-card rounded-3xl border border-border p-6 shadow-soft">
        <div className="flex items-center gap-3 mb-2">
          <ShieldCheck className="size-6 text-primary" />
          <h1 className="text-2xl font-bold">Mentor Settings</h1>
        </div>
        <p className="text-muted-foreground text-sm">Update your public mentor profile and availability.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Photo Section */}
        <div className="bg-card rounded-3xl border border-border p-6 shadow-soft flex items-center gap-6">
          <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            {photoURL ? (
              <img src={photoURL} alt="Profile" className="size-24 rounded-3xl object-cover border-4 border-card shadow-glow" />
            ) : (
              <div className="size-24 rounded-3xl gradient-brand grid place-items-center text-white text-3xl font-bold shadow-glow border-4 border-card">
                {userInitial}
              </div>
            )}
            <div className="absolute inset-0 rounded-3xl bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity grid place-items-center">
              {uploadingPhoto ? <Loader2 className="size-6 text-white animate-spin" /> : <Camera className="size-6 text-white" />}
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-lg">Profile Photo</h3>
            <p className="text-sm text-muted-foreground mt-1 mb-3">A friendly photo helps juniors feel comfortable reaching out.</p>
            <button type="button" onClick={() => fileInputRef.current?.click()} className="px-4 py-2 rounded-xl bg-accent text-primary text-sm font-medium hover:bg-primary/10 transition">
              {uploadingPhoto ? "Uploading..." : "Change Photo"}
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
          </div>
        </div>

        {/* Basic Info */}
        <div className="bg-card rounded-3xl border border-border p-6 shadow-soft space-y-5">
          <h3 className="font-semibold text-lg flex items-center gap-2"><UserIcon className="size-5 text-primary" /> Basic Info</h3>
          
          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Full Name <span className="text-destructive">*</span></label>
              <input type="text" value={form.fullName} onChange={e => update("fullName", e.target.value)} required className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary transition" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <input type="tel" value={form.phone} onChange={e => update("phone", e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary transition" />
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="text-sm font-medium mb-1.5 block">Bio</label>
              <textarea value={form.bio} onChange={e => update("bio", e.target.value)} rows={3} placeholder="Tell juniors about your journey..." className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary transition resize-none" />
            </div>
          </div>
        </div>

        {/* College & Academics */}
        <div className="bg-card rounded-3xl border border-border p-6 shadow-soft space-y-5">
          <h3 className="font-semibold text-lg flex items-center gap-2"><Building className="size-5 text-primary" /> College & Academics</h3>
          
          <div className="grid md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="text-sm font-medium mb-1.5 block">College Name <span className="text-destructive">*</span></label>
              <input type="text" value={form.college} onChange={e => update("college", e.target.value)} required placeholder="e.g. PSG College of Technology" className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary transition" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Branch</label>
              <input type="text" value={form.branch} onChange={e => update("branch", e.target.value)} placeholder="e.g. Computer Science" className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary transition" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Year</label>
              <select value={form.year} onChange={e => update("year", e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary transition appearance-none">
                <option value="">Select Year</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="Graduated">Graduated</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">City</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <input type="text" value={form.city} onChange={e => update("city", e.target.value)} placeholder="College City" className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary transition" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Accommodation</label>
              <select value={form.hostel} onChange={e => update("hostel", e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary transition appearance-none">
                <option value="Day Scholar">Day Scholar</option>
                <option value="Hosteller">Hosteller</option>
              </select>
            </div>
          </div>
        </div>

        {/* Mentorship Details */}
        <div className="bg-card rounded-3xl border border-border p-6 shadow-soft space-y-5">
          <h3 className="font-semibold text-lg flex items-center gap-2"><BookOpen className="size-5 text-primary" /> Mentorship Details</h3>
          
          <div className="grid md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="text-sm font-medium mb-1.5 block">Topics you can help with (comma separated)</label>
              <input type="text" value={form.topics} onChange={e => update("topics", e.target.value)} placeholder="e.g. Placements, Hostel life, Coding, JEE Tips" className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary transition" />
              <p className="text-xs text-muted-foreground mt-1.5">Juniors will see these as tags on your profile.</p>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Available Hours</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <input type="text" value={form.availableHours} onChange={e => update("availableHours", e.target.value)} placeholder="e.g. 6PM - 9PM Weekdays" className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary transition" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Typical Response Time</label>
              <div className="relative">
                <Zap className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <input type="text" value={form.responseTime} onChange={e => update("responseTime", e.target.value)} placeholder="e.g. Within a few hours" className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary transition" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Max Queries / Week</label>
              <div className="relative">
                <MessageSquare className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <input type="number" value={form.maxQueriesPerWeek} onChange={e => update("maxQueriesPerWeek", e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary transition" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button type="submit" disabled={saving} className="px-8 py-3 rounded-2xl gradient-brand text-white font-semibold shadow-glow flex items-center justify-center gap-2 hover:opacity-95 transition disabled:opacity-70">
            {saving ? (<><Loader2 className="size-4 animate-spin" /> Saving...</>) : (<><Save className="size-4" /> Save Profile</>)}
          </button>
        </div>
      </form>
    </div>
  );
}
