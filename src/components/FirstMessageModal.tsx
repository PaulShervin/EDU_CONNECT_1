import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Loader2, BadgeCheck } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import type { SeniorProfile } from "@/types/senior";
import { doc, setDoc, collection } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { toast } from "sonner";
import { useNavigate } from "@tanstack/react-router";

interface FirstMessageModalProps {
  senior: SeniorProfile;
  onClose: () => void;
}

export function FirstMessageModal({ senior, onClose }: FirstMessageModalProps) {
  const { user, userData } = useAuth();
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();

  const handleSend = async () => {
    if (!user || !userData) {
      toast.error("You must be logged in to chat.");
      return;
    }
    if (!message.trim()) {
      toast.error("Please enter a message.");
      return;
    }

    setSending(true);
    try {
      const conversationId = `${user.uid}_${senior.uid}`;
      const now = new Date().toISOString();

      // Create or update conversation document
      await setDoc(doc(db, "conversations", conversationId), {
        juniorId: user.uid,
        seniorId: senior.uid,
        juniorName: userData.fullName || "Aspirant",
        seniorName: senior.fullName,
        juniorPhotoURL: userData.photoURL || "",
        seniorPhotoURL: senior.photoURL || "",
        status: "pending",
        firstMessage: message,
        lastMessage: message,
        lastMessageAt: now,
        createdAt: now,
        updatedAt: now,
        unreadForSenior: 1,
        unreadForJunior: 0,
      }, { merge: true });

      // Add to messages subcollection
      const messageRef = doc(collection(db, "conversations", conversationId, "messages"));
      await setDoc(messageRef, {
        senderId: user.uid,
        receiverId: senior.uid,
        text: message,
        type: "text",
        createdAt: now,
        read: false,
      });

      toast.success("Message request sent to senior! 🚀");
      onClose();
      navigate({ to: "/chat" });
    } catch (error: any) {
      console.error("Failed to send message:", error);
      toast.error("Failed to send message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const initial = senior.fullName?.[0]?.toUpperCase() ?? "S";

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg bg-card rounded-3xl border border-border shadow-2xl overflow-hidden relative"
        >
          {/* Header */}
          <div className="gradient-brand p-5 flex items-center gap-4">
            <div className="relative">
              {senior.photoURL ? (
                <img src={senior.photoURL} alt={senior.fullName} className="size-14 rounded-2xl object-cover border-2 border-white/20" />
              ) : (
                <div className="size-14 rounded-2xl bg-white/20 grid place-items-center text-white font-bold text-xl border-2 border-white/20">{initial}</div>
              )}
              {senior.isVerified && <span className="absolute -bottom-1 -right-1 size-5 rounded-full bg-emerald-500 border-2 border-card grid place-items-center"><BadgeCheck className="size-3 text-white" /></span>}
            </div>
            <div className="flex-1 text-white">
              <div className="font-bold text-lg leading-tight">Chat with {senior.fullName.split(" ")[0]}</div>
              <div className="text-xs text-white/80 mt-0.5">{senior.college} · {senior.branch}</div>
            </div>
            <button onClick={onClose} className="size-8 rounded-xl bg-white/20 grid place-items-center text-white hover:bg-white/30 transition">
              <X className="size-4" />
            </button>
          </div>

          <div className="p-6 space-y-5">
            <div className="bg-accent/50 rounded-2xl p-4 text-sm text-foreground">
              <p>Start the conversation! Introduce yourself and ask your first question.</p>
              <p className="text-muted-foreground text-xs mt-1">Seniors typically respond within {senior.responseTime || "a few hours"}.</p>
            </div>

            <div className="space-y-2">
              <div className="text-xs text-muted-foreground font-medium">Quick starters:</div>
              <div className="flex flex-wrap gap-2">
                {["How is placement?", "How is hostel?", "What is the branch like?"].map((q) => (
                  <button
                    key={q}
                    onClick={() => setMessage(q)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition ${message === q ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-primary/40 hover:bg-accent"}`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`Hi ${senior.fullName.split(" ")[0]}, I wanted to ask about...`}
              rows={4}
              className="w-full px-4 py-3 rounded-2xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition text-sm resize-none"
            />

            <div className="flex justify-end gap-3 pt-2">
              <button onClick={onClose} className="px-5 py-2.5 rounded-xl border border-border text-sm font-medium hover:bg-accent transition">Cancel</button>
              <button
                onClick={handleSend}
                disabled={sending}
                className="px-6 py-2.5 rounded-xl gradient-brand text-white text-sm font-semibold shadow-glow flex items-center gap-2 hover:opacity-90 transition disabled:opacity-70"
              >
                {sending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                {sending ? "Sending..." : "Send Request"}
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
