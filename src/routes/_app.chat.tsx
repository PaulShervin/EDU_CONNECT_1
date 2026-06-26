import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { MessageSquare, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useConversations } from "@/hooks/useConversations";
import { ConversationList } from "@/components/chat/ConversationList";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { motion } from "framer-motion";

export const Route = createFileRoute("/_app/chat")({
  head: () => ({
    meta: [
      { title: "Chats — Edu_Connect" },
      { name: "description", content: "Connect and chat with peers and mentors." },
    ],
  }),
  component: ChatPage,
});

function ChatPage() {
  const { userData } = useAuth();
  const { conversations, loading } = useConversations();
  const [activeId, setActiveId] = useState<string | null>(null);

  const isSenior = userData?.role === "senior";

  // When conversations load, if none is active but we have some, we can auto-select the first one on desktop
  useEffect(() => {
    if (!loading && conversations.length > 0 && !activeId && window.innerWidth >= 1024) {
      setActiveId(conversations[0].id!);
    }
  }, [loading, conversations, activeId]);

  const activeConversation = conversations.find(c => c.id === activeId);

  if (loading) {
    return (
      <div className="h-[calc(100vh-4rem)] flex items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-6rem)] -mx-4 sm:mx-0 sm:rounded-3xl border border-border shadow-soft overflow-hidden bg-background flex">
      
      {/* Left Sidebar - Conversation List */}
      <div 
        className={`w-full lg:w-[360px] shrink-0 h-full ${activeId ? "hidden lg:block" : "block"}`}
      >
        <ConversationList 
          conversations={conversations} 
          activeId={activeId} 
          onSelect={(id) => setActiveId(id)} 
          isSenior={isSenior}
        />
      </div>

      {/* Right Content - Chat Window */}
      <div 
        className={`flex-1 h-full border-l border-border ${!activeId ? "hidden lg:flex" : "flex"} flex-col bg-background`}
      >
        {activeConversation ? (
          <ChatWindow 
            conversation={activeConversation} 
            onBack={() => setActiveId(null)} 
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-card">
            <div className="size-24 rounded-full gradient-brand text-white shadow-glow grid place-items-center mb-6">
              <MessageSquare className="size-10" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Your Conversations</h2>
            <p className="text-muted-foreground text-sm max-w-sm">
              {isSenior 
                ? "Select a student from the list to view their request or continue chatting."
                : "Select a senior from the list to view the chat."}
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
