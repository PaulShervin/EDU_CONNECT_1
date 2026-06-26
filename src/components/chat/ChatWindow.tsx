import { useRef, useEffect } from "react";
import { Loader2, ArrowLeft, MoreVertical, BadgeCheck, ShieldBan } from "lucide-react";
import type { Conversation } from "@/types/chat";
import { useAuth } from "@/hooks/useAuth";
import { useMessages } from "@/hooks/useMessages";
import { MessageBubble } from "./MessageBubble";
import { ChatInput } from "./ChatInput";
import { PendingRequestPanel } from "./PendingRequestPanel";
import { db } from "@/lib/firebase";
import { doc, collection, setDoc, updateDoc } from "firebase/firestore";

interface ChatWindowProps {
  conversation: Conversation;
  onBack: () => void;
}

export function ChatWindow({ conversation, onBack }: ChatWindowProps) {
  const { user, userData } = useAuth();
  const { messages, loading } = useMessages(conversation.id);
  const bottomRef = useRef<HTMLDivElement>(null);

  const isSenior = userData?.role === "senior";
  const otherName = isSenior ? conversation.juniorName : conversation.seniorName;
  const otherPhoto = isSenior ? conversation.juniorPhotoURL : conversation.seniorPhotoURL;
  const initial = otherName?.[0]?.toUpperCase() || "U";

  useEffect(() => {
    // Auto-scroll to bottom
    if (messages.length > 0) {
      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  }, [messages]);

  useEffect(() => {
    // Mark as read when opened
    if (user && conversation.id) {
      const field = isSenior ? "unreadForSenior" : "unreadForJunior";
      if ((conversation as any)[field] > 0) {
        updateDoc(doc(db, "conversations", conversation.id), {
          [field]: 0
        }).catch(console.error);
      }
    }
  }, [conversation.id, user, isSenior]);

  const handleSend = async (text: string) => {
    if (!user || !conversation.id) return;
    
    const now = new Date().toISOString();
    const receiverId = isSenior ? conversation.juniorId : conversation.seniorId;

    // 1. Add message
    const messageRef = doc(collection(db, "conversations", conversation.id, "messages"));
    await setDoc(messageRef, {
      senderId: user.uid,
      receiverId,
      text,
      type: "text",
      createdAt: now,
      read: false,
    });

    // 2. Update conversation
    const unreadField = isSenior ? "unreadForJunior" : "unreadForSenior";
    const currentUnread = (conversation as any)[unreadField] || 0;
    
    await updateDoc(doc(db, "conversations", conversation.id), {
      lastMessage: text,
      lastMessageAt: now,
      updatedAt: now,
      [unreadField]: currentUnread + 1
    });
  };

  const handleAccept = async () => {
    if (!conversation.id) return;
    const now = new Date().toISOString();
    
    await updateDoc(doc(db, "conversations", conversation.id), {
      status: "accepted",
      acceptedAt: now,
      updatedAt: now,
    });

    const sysRef = doc(collection(db, "conversations", conversation.id, "messages"));
    await setDoc(sysRef, {
      senderId: "system",
      receiverId: conversation.juniorId,
      text: `${conversation.seniorName} accepted the chat request.`,
      type: "system",
      createdAt: now,
      read: false,
    });
  };

  const handleBlock = async () => {
    if (!conversation.id) return;
    const now = new Date().toISOString();
    
    await updateDoc(doc(db, "conversations", conversation.id), {
      status: "blocked",
      blockedAt: now,
      updatedAt: now,
    });
  };

  if (conversation.status === "pending") {
    return (
      <div className="flex flex-col h-full bg-background relative">
        <button onClick={onBack} className="absolute top-4 left-4 p-2 rounded-xl bg-card border border-border md:hidden z-10">
          <ArrowLeft className="size-5" />
        </button>
        <PendingRequestPanel 
          conversation={conversation} 
          isSenior={isSenior} 
          onAccept={handleAccept} 
          onBlock={handleBlock} 
        />
      </div>
    );
  }

  const isBlocked = conversation.status === "blocked";

  return (
    <div className="flex flex-col h-full bg-background relative">
      {/* Header */}
      <div className="h-16 border-b border-border bg-card/50 backdrop-blur-md px-4 flex items-center justify-between shrink-0 relative z-10">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 -ml-2 rounded-xl hover:bg-accent md:hidden transition">
            <ArrowLeft className="size-5" />
          </button>
          
          <div className="relative">
            {otherPhoto ? (
              <img src={otherPhoto} alt={otherName} className="size-10 rounded-full object-cover" />
            ) : (
              <div className="size-10 rounded-full gradient-brand text-white font-bold grid place-items-center shadow-sm">
                {initial}
              </div>
            )}
            {/* Status indicator */}
            {!isBlocked && <span className="absolute bottom-0 right-0 size-2.5 rounded-full bg-emerald-500 border-2 border-card" />}
            {isBlocked && <span className="absolute bottom-0 right-0 size-2.5 rounded-full bg-destructive border-2 border-card" />}
          </div>
          
          <div>
            <div className="font-semibold text-sm flex items-center gap-1.5">
              {otherName} 
              {!isSenior && <BadgeCheck className="size-3.5 text-emerald-500" />}
            </div>
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              {isBlocked ? (
                <><ShieldBan className="size-3" /> Blocked</>
              ) : (
                "Online"
              )}
            </div>
          </div>
        </div>

        <button className="p-2 rounded-xl hover:bg-accent transition text-muted-foreground">
          <MoreVertical className="size-5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 bg-muted/10 relative">
        {/* Chat background pattern optional */}
        
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <Loader2 className="size-8 animate-spin text-primary/50" />
          </div>
        ) : (
          <div className="max-w-4xl mx-auto flex flex-col justify-end min-h-full pb-4">
            {messages.map(msg => (
              <MessageBubble 
                key={msg.id} 
                message={msg} 
                isOwn={msg.senderId === user?.uid} 
              />
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <ChatInput 
        onSend={handleSend} 
        disabled={isBlocked} 
        placeholder={isBlocked ? "Messaging is disabled (Request Blocked)" : undefined}
      />
    </div>
  );
}
