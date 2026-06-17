import React, { createContext, useContext, useEffect, useState } from "react";
import {
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

interface AuthContextType {
  user: User | null;
  userData: any | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  logIn: (email: string, password: string) => Promise<void>;
  logOut: () => Promise<void>;
  saveOnboarding: (data: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen to Firebase auth state
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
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

    return () => unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, fullName: string) => {
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const newUser = userCredential.user;
      
      // Update Firebase Auth profile display name
      await updateProfile(newUser, { displayName: fullName });

      // Create document in Firestore
      const initialUserData = {
        uid: newUser.uid,
        email,
        fullName,
        onboardingCompleted: false,
        createdAt: new Date().toISOString(),
      };
      
      await setDoc(doc(db, "users", newUser.uid), initialUserData);
      setUserData(initialUserData);
      setUser(newUser);
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const logIn = async (email: string, password: string) => {
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const currentUser = userCredential.user;
      
      // Load user details
      const userDocRef = doc(db, "users", currentUser.uid);
      const userDoc = await getDoc(userDocRef);
      if (userDoc.exists()) {
        setUserData(userDoc.data());
      } else {
        // Fallback document if not exists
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

  return (
    <AuthContext.Provider value={{ user, userData, loading, signUp, logIn, logOut, saveOnboarding }}>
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
