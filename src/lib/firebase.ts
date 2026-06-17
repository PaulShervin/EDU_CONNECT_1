import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyB55JCjKEF7jCIy428UsULzDmb4i8nbbvM",
  authDomain: "seniorsage-d8b20.firebaseapp.com",
  projectId: "seniorsage-d8b20",
  storageBucket: "seniorsage-d8b20.firebasestorage.app",
  messagingSenderId: "720468828019",
  appId: "1:720468828019:web:ad5d213a9f8fcf2d85ef06",
  measurementId: "G-RKBJ5F7S7S"
};

// Initialize Firebase client-side/server-side safely
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

// Initialize Analytics conditionally (browser environment only)
let analytics: any = null;
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

export { app, auth, db, analytics };
