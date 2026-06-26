import { useState, useEffect } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Conversation } from "@/types/chat";
import { useAuth } from "./useAuth";

export function useConversations() {
  const { user, userData } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !userData) {
      setConversations([]);
      setLoading(false);
      return;
    }

    const field = userData.role === "senior" ? "seniorId" : "juniorId";
    
    // We cannot reliably sort by createdAt locally if we have > 100s of chats without an index, 
    // but without an index on (seniorId, updatedAt), we just fetch all for that user and sort in memory.
    const q = query(
      collection(db, "conversations"),
      where(field, "==", user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Conversation));
      
      // Sort descending by lastMessageAt or createdAt
      fetched.sort((a, b) => {
        const timeA = new Date((a.lastMessageAt || a.createdAt) as string).getTime();
        const timeB = new Date((b.lastMessageAt || b.createdAt) as string).getTime();
        return timeB - timeA;
      });

      setConversations(fetched);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching conversations:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, userData?.role]);

  return { conversations, loading };
}
