import React, { createContext, useContext, useEffect, useState } from "react";
import {
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  deleteUser,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

// ── Helper: compress an image file to a small Base64 JPEG string ─────────────
function compressImage(file: File, maxSize = 200, quality = 0.7): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        // Calculate new dimensions (fit within maxSize x maxSize)
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }

        // Draw onto a canvas and export as compressed JPEG
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas not supported"));
        ctx.drawImage(img, 0, 0, width, height);
        const base64 = canvas.toDataURL("image/jpeg", quality);
        resolve(base64); // e.g. "data:image/jpeg;base64,/9j/4AAQ..."
      };
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

interface AuthContextType {
  user: User | null;
  userData: any | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string, role?: "junior" | "senior") => Promise<void>;
  logIn: (email: string, password: string) => Promise<void>;
  logOut: () => Promise<void>;
  saveOnboarding: (data: any) => Promise<void>;
  saveSeniorOnboarding: (data: any) => Promise<void>;
  updateUserProfile: (data: any) => Promise<void>;
  uploadProfilePhoto: (file: File) => Promise<string>;
  deleteAccount: (password: string) => Promise<void>;
  refreshUserData: () => Promise<void>;  // NEW: force refresh from Firestore
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let authResolved = false;

    // Safety timeout: if onAuthStateChanged never fires (Firebase not connected,
    // network issues, etc.), stop loading after 5 seconds so the app doesn't hang.
    const safetyTimer = setTimeout(() => {
      if (!authResolved) {
        console.warn("Auth state listener timed out — treating user as not logged in");
        authResolved = true;
        setUser(null);
        setUserData(null);
        setLoading(false);
      }
    }, 5000);

    // Listen to Firebase auth state
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      authResolved = true;
      clearTimeout(safetyTimer);

      if (currentUser) {
        setUser(currentUser);
        try {
          // Timeout Firestore calls to prevent infinite loading if DB is not created
          const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Firestore timeout")), 5000)
          );
          const userDocRef = doc(db, "users", currentUser.uid);
          const userDoc = await Promise.race([getDoc(userDocRef), timeoutPromise]) as any;
          if (userDoc.exists()) {
            setUserData(userDoc.data());
          } else {
            const initialUserData = {
              uid: currentUser.uid,
              email: currentUser.email || "",
              fullName: currentUser.displayName || "Aspirant",
              onboardingCompleted: false,
              createdAt: new Date().toISOString(),
            };
            try {
              await Promise.race([setDoc(userDocRef, initialUserData), timeoutPromise]);
            } catch {
              // Firestore write failed/timed out, continue with local data
            }
            setUserData(initialUserData);
          }
        } catch (error) {
          console.error("Error loading user document from Firestore:", error);
          // Fallback: use basic auth data so the app doesn't get stuck
          setUserData({
            uid: currentUser.uid,
            email: currentUser.email || "",
            fullName: currentUser.displayName || "Aspirant",
            onboardingCompleted: false,
          });
        }
      } else {
        setUser(null);
        setUserData(null);
      }
      setLoading(false);
    });

    return () => {
      clearTimeout(safetyTimer);
      unsubscribe();
    };
  }, []);

  const signUp = async (email: string, password: string, fullName: string, role: "junior" | "senior" = "junior") => {
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: fullName });

      const userDocRef = doc(db, "users", cred.user.uid);
      const newUserData = {
        uid: cred.user.uid,
        email,
        fullName,
        role,
        onboardingCompleted: false,
        createdAt: new Date().toISOString(),
      };
      await setDoc(userDocRef, newUserData);
      setUserData(newUserData);
      setUser(cred.user);
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const logIn = async (email: string, password: string) => {
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const currentUser = cred.user;
      const userDocRef = doc(db, "users", currentUser.uid);
      const userDoc = await getDoc(userDocRef);
      if (userDoc.exists()) {
        setUserData(userDoc.data());
      } else {
        const fallbackData = {
          uid: currentUser.uid,
          email: currentUser.email || "",
          fullName: currentUser.displayName || "Aspirant",
          onboardingCompleted: false,
          createdAt: new Date().toISOString(),
        };
        await setDoc(userDocRef, fallbackData);
        setUserData(fallbackData);
      }
      setUser(currentUser);
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const logOut = async () => {
    setLoading(true);
    try {
      await signOut(auth);
      setUser(null);
      setUserData(null);
    } finally {
      setLoading(false);
    }
  };

  const saveOnboarding = async (onboardingData: any) => {
    if (!user) throw new Error("No authenticated user found.");
    
    const userDocRef = doc(db, "users", user.uid);
    const updatedData = {
      ...onboardingData,
      onboardingCompleted: true,
      updatedAt: new Date().toISOString(),
    };
    
    await updateDoc(userDocRef, updatedData);
    setUserData((prev: any) => ({
      ...prev,
      ...updatedData,
    }));
  };

  const saveSeniorOnboarding = async (seniorData: any) => {
    if (!user) throw new Error("No authenticated user found.");

    const userDocRef = doc(db, "users", user.uid);
    const now = new Date().toISOString();

    // Read existing user doc to carry forward name, email, photo, etc.
    let existingUser: any = {};
    try {
      const snap = await getDoc(userDocRef);
      if (snap.exists()) existingUser = snap.data();
    } catch { /* ignore */ }

    const updatedUserData = {
      ...seniorData,
      role: "senior",
      onboardingCompleted: true,
      isVerified: false,
      verificationStatus: "not_started",
      rating: existingUser.rating ?? 0,
      reviews: existingUser.reviews ?? 0,
      answered: existingUser.answered ?? 0,
      profileViews: existingUser.profileViews ?? 0,
      updatedAt: now,
    };

    // 1. Update users/{uid}
    await updateDoc(userDocRef, updatedUserData);

    // 2. Write to seniorProfiles/{uid} (the public mentor profile)
    const profileRef = doc(db, "seniorProfiles", user.uid);
    const seniorProfileDoc = {
      uid: user.uid,
      email: user.email ?? existingUser.email ?? "",
      fullName: existingUser.fullName ?? user.displayName ?? "",
      photoURL: existingUser.photoURL ?? "",
      role: "senior" as const,
      onboardingCompleted: true,
      college: seniorData.college ?? "",
      branch: seniorData.branch ?? "",
      year: seniorData.year ?? "",
      city: seniorData.city ?? "",
      hostel: seniorData.hostel ?? "Day Scholar",
      topics: seniorData.topics ?? [],
      bio: seniorData.bio ?? existingUser.bio ?? "",
      phone: seniorData.phone ?? existingUser.phone ?? "",
      availableHours: seniorData.availableHours ?? "Flexible",
      responseTime: seniorData.responseTime ?? "A few hours",
      maxQueriesPerWeek: seniorData.maxQueriesPerWeek ?? "10",
      isVerified: false,
      verificationStatus: "not_started",
      rating: existingUser.rating ?? 0,
      reviews: existingUser.reviews ?? 0,
      answered: existingUser.answered ?? 0,
      profileViews: existingUser.profileViews ?? 0,
      createdAt: existingUser.createdAt ?? now,
      updatedAt: now,
    };
    await setDoc(profileRef, seniorProfileDoc, { merge: true });

    setUserData((prev: any) => ({
      ...prev,
      ...updatedUserData,
    }));
  };

  // ── Update user profile data ─────────────────────────────────────────────
  const updateUserProfile = async (profileData: any) => {
    if (!user) throw new Error("No authenticated user found.");

    const userDocRef = doc(db, "users", user.uid);
    const updatedData = {
      ...profileData,
      updatedAt: new Date().toISOString(),
    };

    // Update Firestore users doc
    await updateDoc(userDocRef, updatedData);

    // Update Firebase Auth display name if changed
    if (profileData.fullName && profileData.fullName !== user.displayName) {
      await updateProfile(user, { displayName: profileData.fullName });
    }

    // Update Firebase Auth photo URL if changed
    if (profileData.photoURL !== undefined) {
      await updateProfile(user, { photoURL: profileData.photoURL });
    }

    // ── If senior, also sync seniorProfiles/{uid} ──────────────────────
    // We check userData?.role here (local state) for the role check
    if (userData?.role === "senior") {
      const seniorFields: Record<string, any> = {
        updatedAt: updatedData.updatedAt,
      };
      const syncKeys = [
        "fullName", "photoURL", "phone", "bio",
        "college", "branch", "year", "city", "hostel",
        "topics", "availableHours", "responseTime", "maxQueriesPerWeek",
      ];
      for (const key of syncKeys) {
        if (profileData[key] !== undefined) {
          seniorFields[key] = profileData[key];
        }
      }
      const profileRef = doc(db, "seniorProfiles", user.uid);
      try {
        await setDoc(profileRef, seniorFields, { merge: true });
      } catch (syncErr) {
        // Non-critical — log but don't throw
        console.warn("[updateUserProfile] Failed to sync seniorProfiles:", syncErr);
      }
    }

    setUserData((prev: any) => ({
      ...prev,
      ...updatedData,
    }));
  };

  // ── Upload profile photo (compressed Base64 stored in Firestore) ──────────
  const uploadProfilePhoto = async (file: File): Promise<string> => {
    if (!user) throw new Error("No authenticated user found.");

    // Compress image to ~200x200 JPEG Base64 (~15-30 KB text)
    const base64Photo = await compressImage(file, 200, 0.7);

    // Store the Base64 string in Firestore user document
    const userDocRef = doc(db, "users", user.uid);
    await updateDoc(userDocRef, {
      photoURL: base64Photo,
      updatedAt: new Date().toISOString(),
    });

    // If senior, also sync photo to seniorProfiles
    if (userData?.role === "senior") {
      const profileRef = doc(db, "seniorProfiles", user.uid);
      try {
        await setDoc(profileRef, { photoURL: base64Photo, updatedAt: new Date().toISOString() }, { merge: true });
      } catch { /* non-critical */ }
    }

    // Update Firebase Auth profile (use empty string — Auth photoURL has a
    // URL length limit and Base64 strings are too long for it)
    try {
      await updateProfile(user, { photoURL: "" });
    } catch {
      // Non-critical — Auth profile photo is cosmetic only
    }

    setUserData((prev: any) => ({
      ...prev,
      photoURL: base64Photo,
    }));

    return base64Photo;
  };

  // ── Force refresh user data from Firestore ────────────────────────────────
  const refreshUserData = async () => {
    if (!user) return;
    try {
      const userDocRef = doc(db, "users", user.uid);
      const snap = await getDoc(userDocRef);
      if (snap.exists()) {
        setUserData(snap.data());
      }
    } catch (err) {
      console.error("[refreshUserData] failed:", err);
    }
  };

  // ── Delete account ────────────────────────────────────────────────────────
  const deleteAccount = async (password: string) => {
    if (!user || !user.email) throw new Error("No authenticated user found.");

    // Re-authenticate user first (required by Firebase for account deletion)
    const credential = EmailAuthProvider.credential(user.email, password);
    await reauthenticateWithCredential(user, credential);

    // Delete user data from Firestore
    const userDocRef = doc(db, "users", user.uid);
    await deleteDoc(userDocRef);

    // Delete the Firebase Auth account
    await deleteUser(user);

    setUser(null);
    setUserData(null);
  };

  return (
    <AuthContext.Provider value={{ user, userData, loading, signUp, logIn, logOut, saveOnboarding, saveSeniorOnboarding, updateUserProfile, uploadProfilePhoto, deleteAccount, refreshUserData }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
