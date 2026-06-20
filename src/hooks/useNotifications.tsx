import { useState, useEffect, useCallback } from "react";
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  writeBatch,
  getDocs,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "./useAuth";

export interface Notification {
  id: string;
  uid: string;              // owner's UID
  type: "Recommendation" | "Message" | "Update" | "Prediction" | "Reminder" | "System" | "Welcome";
  title: string;
  body: string;
  icon: string;             // icon key: college, message, heart, predict, calendar, users, bell, mail
  unread: boolean;
  createdAt: any;           // Firestore Timestamp
  // Contact info attached to each notification so user knows which identity received it
  deliveredTo?: string;     // email or phone that this notification was sent to
  deliveryChannel?: "email" | "phone"; // which channel
}

export function useNotifications() {
  const { user, userData } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  // ── Real-time listener on notifications collection ──────────────────────
  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, "notifications"),
      where("uid", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: Notification[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as Notification[];
        setNotifications(items);
        setUnreadCount(items.filter((n) => n.unread).length);
        setLoading(false);
      },
      (error) => {
        console.error("Notifications listener error:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // ── Mark a single notification as read ──────────────────────────────────
  const markAsRead = useCallback(
    async (notificationId: string) => {
      const docRef = doc(db, "notifications", notificationId);
      await updateDoc(docRef, { unread: false });
    },
    []
  );

  // ── Mark ALL notifications as read ──────────────────────────────────────
  const markAllAsRead = useCallback(async () => {
    if (!user) return;
    const q = query(
      collection(db, "notifications"),
      where("uid", "==", user.uid),
      where("unread", "==", true)
    );
    const snapshot = await getDocs(q);
    if (snapshot.empty) return;

    const batch = writeBatch(db);
    snapshot.docs.forEach((d) => {
      batch.update(d.ref, { unread: false });
    });
    await batch.commit();
  }, [user]);

  // ── Delete a notification ───────────────────────────────────────────────
  const deleteNotification = useCallback(async (notificationId: string) => {
    const docRef = doc(db, "notifications", notificationId);
    await deleteDoc(docRef);
  }, []);

  // ── Clear all notifications ─────────────────────────────────────────────
  const clearAll = useCallback(async () => {
    if (!user) return;
    const q = query(
      collection(db, "notifications"),
      where("uid", "==", user.uid)
    );
    const snapshot = await getDocs(q);
    if (snapshot.empty) return;

    const batch = writeBatch(db);
    snapshot.docs.forEach((d) => {
      batch.delete(d.ref);
    });
    await batch.commit();
  }, [user]);

  // ── Create a new notification (used internally / from admin / triggers) ─
  const createNotification = useCallback(
    async (data: {
      type: Notification["type"];
      title: string;
      body: string;
      icon: string;
      deliveredTo?: string;
      deliveryChannel?: "email" | "phone";
    }) => {
      if (!user) return;
      await addDoc(collection(db, "notifications"), {
        uid: user.uid,
        ...data,
        unread: true,
        createdAt: Timestamp.now(),
        deliveredTo: data.deliveredTo || userData?.email || user.email || "",
        deliveryChannel: data.deliveryChannel || "email",
      });
    },
    [user, userData]
  );

  // ── Seed welcome notifications (call once when user first visits) ───────
  const seedWelcomeNotifications = useCallback(async () => {
    if (!user || !userData) return;

    const email = userData.email || user.email || "";
    const phone = userData.phone || "";
    const now = Timestamp.now();

    const welcomeNotifs = [
      {
        uid: user.uid,
        type: "Welcome",
        title: "🎉 Welcome to CollegeCraft AI!",
        body: `Your account (${email}) is all set up. Start exploring Tamil Nadu's top colleges now!`,
        icon: "bell",
        unread: true,
        createdAt: now,
        deliveredTo: email,
        deliveryChannel: "email",
      },
      {
        uid: user.uid,
        type: "Recommendation",
        title: "🎓 College Matches Ready!",
        body: "Based on your profile, we've found top colleges that match your preferences. Check them out in Explore!",
        icon: "college",
        unread: true,
        createdAt: Timestamp.fromMillis(now.toMillis() - 60000),
        deliveredTo: email,
        deliveryChannel: "email",
      },
      {
        uid: user.uid,
        type: "System",
        title: "✅ Profile Setup Complete",
        body: `Your profile is verified with ${email}. Update your details anytime from the Profile page.`,
        icon: "users",
        unread: true,
        createdAt: Timestamp.fromMillis(now.toMillis() - 120000),
        deliveredTo: email,
        deliveryChannel: "email",
      },
      {
        uid: user.uid,
        type: "Prediction",
        title: "📊 Try the College Predictor",
        body: "Enter your exam scores to get AI-powered predictions for your best-fit colleges.",
        icon: "predict",
        unread: false,
        createdAt: Timestamp.fromMillis(now.toMillis() - 180000),
        deliveredTo: email,
        deliveryChannel: "email",
      },
      {
        uid: user.uid,
        type: "Reminder",
        title: "📅 Admission Season 2026",
        body: "Key counselling dates for TNEA, JoSAA, and private university admissions are approaching. Stay prepared!",
        icon: "calendar",
        unread: false,
        createdAt: Timestamp.fromMillis(now.toMillis() - 300000),
        deliveredTo: email,
        deliveryChannel: "email",
      },
    ];

    // If user has a phone number, add a phone-delivered notification
    if (phone) {
      welcomeNotifs.push({
        uid: user.uid,
        type: "Update",
        title: "📱 Phone Verified",
        body: `Your phone number (${phone}) has been linked to your account. You'll receive important alerts on this number.`,
        icon: "bell",
        unread: true,
        createdAt: Timestamp.fromMillis(now.toMillis() - 90000),
        deliveredTo: phone,
        deliveryChannel: "phone",
      });
    }

    const batch = writeBatch(db);
    welcomeNotifs.forEach((n) => {
      const ref = doc(collection(db, "notifications"));
      batch.set(ref, n);
    });
    await batch.commit();
  }, [user, userData]);

  return {
    notifications,
    loading,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    createNotification,
    seedWelcomeNotifications,
  };
}
