import { useState, useEffect } from "react";
import { collection, query, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Message } from "@/types/chat";

export function useMessages(conversationId: string | undefined) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!conversationId) {
      setMessages([]);
      setLoading(false);
      return;
    }

    // Since we want to sort by createdAt, we would normally use orderBy("createdAt", "asc").
    // However, without a composite index if we used where clauses, it would fail. 
    // Here we just fetch all messages for a specific conversation, which is a subcollection.
    // Ordering by createdAt on a subcollection without where clauses usually works without a custom index.
    // But to be safe and avoid "Missing Index" errors on MVP, we can sort in memory.
    const q = query(
      collection(db, "conversations", conversationId, "messages")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));
      
      // Sort ascending by createdAt
      fetched.sort((a, b) => {
        const timeA = new Date(a.createdAt as string).getTime();
        const timeB = new Date(b.createdAt as string).getTime();
        return timeA - timeB;
      });

      setMessages(fetched);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching messages:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [conversationId]);

  return { messages, loading };
}
