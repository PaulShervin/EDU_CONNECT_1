import { motion } from "framer-motion";
import { Check, ShieldBan, MessageSquare } from "lucide-react";
import type { Conversation } from "@/types/chat";
import { formatDistanceToNow } from "date-fns";

interface PendingRequestPanelProps {
  conversation: Conversation;
  isSenior: boolean;
  onAccept: () => void;
  onBlock: () => void;
}

export function PendingRequestPanel({ conversation, isSenior, onAccept, onBlock }: PendingRequestPanelProps) {
  if (!isSenior) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center">
        <div className="size-20 rounded-full bg-amber-100 text-amber-500 grid place-items-center mb-6">
          <MessageSquare className="size-10" />
        </div>
        <h2 className="text-xl font-bold mb-2">Message Request Sent</h2>
        <p className="text-muted-foreground text-sm max-w-sm mb-6">
          Waiting for <strong>{conversation.seniorName}</strong> to accept your request. You will be able to continue chatting once they accept.
        </p>
        
        <div className="bg-card border border-border rounded-2xl p-5 shadow-soft w-full max-w-md text-left">
          <div className="text-xs text-muted-foreground font-medium mb-3 uppercase tracking-wider">Your First Message</div>
          <div className="bg-accent/50 p-4 rounded-xl text-sm italic">
            "{conversation.firstMessage}"
          </div>
          <div className="text-right text-[10px] text-muted-foreground mt-2">
            Sent {conversation.createdAt ? formatDistanceToNow(new Date(conversation.createdAt as string), { addSuffix: true }) : "recently"}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full p-6 text-center">
      <div className="size-20 rounded-full gradient-brand text-white shadow-glow grid place-items-center mb-6 text-3xl font-bold">
        {conversation.juniorPhotoURL ? (
          <img src={conversation.juniorPhotoURL} alt={conversation.juniorName} className="size-full rounded-full object-cover" />
        ) : (
          conversation.juniorName?.[0]?.toUpperCase() || "A"
        )}
      </div>
      <h2 className="text-xl font-bold mb-2">{conversation.juniorName} sent a request</h2>
      <p className="text-muted-foreground text-sm max-w-sm mb-8">
        Please accept the request to continue chatting. If you block them, they won't be able to send you more messages.
      </p>

      <div className="bg-card border border-border rounded-2xl p-5 shadow-soft w-full max-w-md text-left relative">
        {/* Chat bubble tail pointer */}
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 border-8 border-transparent border-b-border" />
        <div className="absolute -top-[11px] left-1/2 -translate-x-1/2 border-8 border-transparent border-b-card" />
        
        <div className="text-xs text-muted-foreground font-medium mb-3 uppercase tracking-wider">Message Preview</div>
        <div className="bg-accent/50 p-4 rounded-xl text-sm leading-relaxed">
          "{conversation.firstMessage}"
        </div>
        <div className="text-right text-[10px] text-muted-foreground mt-2">
          {conversation.createdAt ? formatDistanceToNow(new Date(conversation.createdAt as string), { addSuffix: true }) : "recently"}
        </div>
      </div>

      <div className="flex gap-4 mt-8 w-full max-w-sm">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onAccept}
          className="flex-1 py-3 rounded-xl gradient-brand text-white font-semibold shadow-glow flex items-center justify-center gap-2"
        >
          <Check className="size-4" /> Accept
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onBlock}
          className="flex-1 py-3 rounded-xl bg-destructive/10 text-destructive font-semibold hover:bg-destructive/20 transition flex items-center justify-center gap-2"
        >
          <ShieldBan className="size-4" /> Block
        </motion.button>
      </div>
    </div>
  );
}
