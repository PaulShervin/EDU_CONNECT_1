// ── Shared SeniorProfile type ──────────────────────────────────────────────
// This is the canonical type for a senior mentor profile.
// Documents live in Firestore at: seniorProfiles/{uid}

export type SeniorProfile = {
  uid: string;
  email?: string;
  fullName: string;
  photoURL?: string;

  role: "senior";
  onboardingCompleted: boolean;

  college: string;
  branch: string;
  year: string;
  city: string;
  hostel: "Hosteller" | "Day Scholar" | string;

  topics: string[];
  bio?: string;
  phone?: string;

  availableHours: string;
  responseTime: string;
  maxQueriesPerWeek: string;

  isVerified: boolean;
  verificationStatus?: "not_started" | "pending" | "verified" | "rejected";

  rating: number;
  reviews: number;
  answered: number;
  profileViews: number;

  createdAt: string;
  updatedAt: string;
};

// Sensible defaults for missing fields
export const SENIOR_DEFAULTS: Partial<SeniorProfile> = {
  rating: 0,
  reviews: 0,
  answered: 0,
  profileViews: 0,
  isVerified: false,
  verificationStatus: "not_started",
  topics: [],
  bio: "",
  phone: "",
  hostel: "Day Scholar",
  availableHours: "Flexible",
  responseTime: "A few hours",
  maxQueriesPerWeek: "10",
};
