import { useState, useEffect, useCallback, useRef } from "react";
import {
  collection, query, where, getDocs, doc, getDoc, orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { SeniorProfile } from "@/types/senior";
import { SENIOR_DEFAULTS } from "@/types/senior";

// ── Types ──────────────────────────────────────────────────────────────────

export type SeniorFilters = {
  search?: string;
  college?: string;
  branch?: string;
  year?: string;
  hostel?: string;
  topic?: string;
  city?: string;
  verifiedOnly?: boolean;
};

type UseSeniorsOptions = {
  filters?: SeniorFilters;
  pageSize?: number;
};

type UseSeniorsResult = {
  seniors: SeniorProfile[];
  allFiltered: SeniorProfile[];  // total filtered results (for count display)
  loading: boolean;
  error: string | null;

  page: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;

  nextPage: () => void;
  prevPage: () => void;
  resetPagination: () => void;
  refetch: () => Promise<void>;
};

// ── Helper: build a searchable text blob for a senior ──────────────────────

function buildSearchText(s: SeniorProfile): string {
  return [
    s.fullName,
    s.college,
    s.branch,
    s.city,
    ...(s.topics ?? []),
    s.bio ?? "",
  ]
    .join(" ")
    .toLowerCase();
}

// ── Helper: apply client-side filters ─────────────────────────────────────

function applyFilters(seniors: SeniorProfile[], filters: SeniorFilters): SeniorProfile[] {
  let result = seniors;

  if (filters.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    result = result.filter((s) => buildSearchText(s).includes(q));
  }
  if (filters.college) {
    result = result.filter((s) =>
      s.college?.toLowerCase().includes(filters.college!.toLowerCase())
    );
  }
  if (filters.branch) {
    result = result.filter((s) =>
      s.branch?.toLowerCase().includes(filters.branch!.toLowerCase())
    );
  }
  if (filters.year) {
    result = result.filter((s) => s.year === filters.year);
  }
  if (filters.hostel) {
    result = result.filter((s) => s.hostel === filters.hostel);
  }
  if (filters.topic) {
    result = result.filter((s) =>
      s.topics?.some((t) => t.toLowerCase().includes(filters.topic!.toLowerCase()))
    );
  }
  if (filters.city) {
    result = result.filter((s) =>
      s.city?.toLowerCase().includes(filters.city!.toLowerCase())
    );
  }
  if (filters.verifiedOnly) {
    result = result.filter((s) => s.isVerified === true);
  }

  return result;
}

// ── Main hook ──────────────────────────────────────────────────────────────

export function useSeniors({
  filters = {},
  pageSize = 8,
}: UseSeniorsOptions = {}): UseSeniorsResult {
  const [allSeniors, setAllSeniors] = useState<SeniorProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const isMounted = useRef(true);

  // Fetch all seniors from Firestore once (Phase 1 uses client-side filtering)
  const fetchSeniors = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Primary query: all completed senior profiles
      const q = query(
        collection(db, "seniorProfiles"),
        where("role", "==", "senior"),
        where("onboardingCompleted", "==", true),
        orderBy("updatedAt", "desc")
      );
      const snapshot = await getDocs(q);
      const fetched: SeniorProfile[] = snapshot.docs.map((docSnap) => ({
        ...SENIOR_DEFAULTS,
        ...(docSnap.data() as SeniorProfile),
        uid: docSnap.id,
      }));
      if (isMounted.current) {
        setAllSeniors(fetched);
      }
    } catch (err: any) {
      // Fallback: if index error, try without orderBy
      if (err?.code === "failed-precondition" || err?.message?.includes("index")) {
        try {
          const q2 = query(
            collection(db, "seniorProfiles"),
            where("role", "==", "senior"),
            where("onboardingCompleted", "==", true)
          );
          const snapshot2 = await getDocs(q2);
          const fetched: SeniorProfile[] = snapshot2.docs
            .map((docSnap) => ({
              ...SENIOR_DEFAULTS,
              ...(docSnap.data() as SeniorProfile),
              uid: docSnap.id,
            }))
            .sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""));
          if (isMounted.current) {
            setAllSeniors(fetched);
          }
        } catch (innerErr: any) {
          if (isMounted.current) setError(innerErr.message ?? "Failed to load seniors.");
        }
      } else {
        if (isMounted.current) setError(err.message ?? "Failed to load seniors.");
      }
    } finally {
      if (isMounted.current) setLoading(false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    isMounted.current = true;
    fetchSeniors();
    return () => { isMounted.current = false; };
  }, [fetchSeniors]);

  // Re-calculate filtered + paginated results whenever filters or page change
  const allFiltered = applyFilters(allSeniors, filters);
  const start = (page - 1) * pageSize;
  const seniors = allFiltered.slice(start, start + pageSize);
  const hasNextPage = start + pageSize < allFiltered.length;
  const hasPrevPage = page > 1;

  const nextPage = useCallback(() => {
    if (hasNextPage) setPage((p) => p + 1);
  }, [hasNextPage]);

  const prevPage = useCallback(() => {
    if (hasPrevPage) setPage((p) => p - 1);
  }, [hasPrevPage]);

  const resetPagination = useCallback(() => setPage(1), []);

  return {
    seniors,
    allFiltered,
    loading,
    error,
    page,
    pageSize,
    hasNextPage,
    hasPrevPage,
    nextPage,
    prevPage,
    resetPagination,
    refetch: fetchSeniors,
  };
}

// ── Utility: fetch a single senior profile ────────────────────────────────

export async function fetchSeniorProfile(uid: string): Promise<SeniorProfile | null> {
  try {
    const ref = doc(db, "seniorProfiles", uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return { ...SENIOR_DEFAULTS, ...(snap.data() as SeniorProfile), uid: snap.id };
  } catch {
    return null;
  }
}

// ── Utility: ensure a senior who only has a users/{uid} doc gets synced ───

export async function ensureSeniorProfileSynced(uid: string): Promise<void> {
  try {
    const { doc: fsDoc, getDoc: fsGetDoc, setDoc: fsSetDoc } = await import("firebase/firestore");
    const userRef = fsDoc(db, "users", uid);
    const userSnap = await fsGetDoc(userRef);
    if (!userSnap.exists()) return;

    const userData = userSnap.data();
    if (userData.role !== "senior" || !userData.onboardingCompleted) return;

    const profileRef = fsDoc(db, "seniorProfiles", uid);
    const profileSnap = await fsGetDoc(profileRef);
    if (profileSnap.exists()) return; // already synced

    // Create the seniorProfile from users doc
    const now = new Date().toISOString();
    await fsSetDoc(profileRef, {
      uid,
      email: userData.email ?? "",
      fullName: userData.fullName ?? "",
      photoURL: userData.photoURL ?? "",
      role: "senior",
      onboardingCompleted: true,
      college: userData.college ?? "",
      branch: userData.branch ?? "",
      year: userData.year ?? "",
      city: userData.city ?? "",
      hostel: userData.hostel ?? "Day Scholar",
      topics: userData.topics ?? [],
      bio: userData.bio ?? "",
      phone: userData.phone ?? "",
      availableHours: userData.availableHours ?? "Flexible",
      responseTime: userData.responseTime ?? "A few hours",
      maxQueriesPerWeek: userData.maxQueriesPerWeek ?? "10",
      isVerified: false,
      verificationStatus: "not_started",
      rating: userData.rating ?? 0,
      reviews: userData.reviews ?? 0,
      answered: userData.answered ?? 0,
      profileViews: userData.profileViews ?? 0,
      createdAt: userData.createdAt ?? now,
      updatedAt: now,
    });
  } catch (err) {
    console.error("[ensureSeniorProfileSynced] Failed to sync senior profile:", err);
  }
}
