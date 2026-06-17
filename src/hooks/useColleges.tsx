import { useEffect, useState } from "react";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface College {
  id: string;
  name: string;
  location: string;
  match: number;
  package: string;
  placement: string;
  fees: string;
  rank: string;
  tags: string[];
  rating: number;
  type: string;
}

export function useColleges() {
  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Safety timeout: if Firestore doesn't respond in 5s, stop loading
    const timeout = setTimeout(() => {
      setLoading(false);
    }, 5000);

    const q = query(collection(db, "colleges"), orderBy("name"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        clearTimeout(timeout);
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as College[];
        setColleges(data);
        setLoading(false);
      },
      (error) => {
        clearTimeout(timeout);
        console.error("Error fetching colleges:", error);
        setLoading(false);
      }
    );

    return () => {
      clearTimeout(timeout);
      unsubscribe();
    };
  }, []);

  return { colleges, loading };
}
