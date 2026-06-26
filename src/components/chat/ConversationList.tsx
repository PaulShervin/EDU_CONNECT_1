import { useState } from "react";
import { Search, MessageSquare, ShieldBan, BadgeCheck, CheckCircle2 } from "lucide-react";
import type { Conversation } from "@/types/chat";
import { formatDistanceToNow } from "date-fns";

interface ConversationListProps {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  isSenior: boolean;
}

export function ConversationList({ conversations, activeId, onSelect, isSenior }: ConversationListProps) {
  const [search, setSearch] = useState("");

  const filtered = conversations.filter(c => {
    const name = isSenior ? c.juniorName : c.seniorName;
    const matchName = name.toLowerCase().includes(search.toLowerCase());
    const matchMsg = c.lastMessage.toLowerCase().includes(search.toLowerCase());
    return matchName || matchMsg;
  });

  return (
    <div className="flex flex-col h-full bg-card border-r border-border">
      <div className="p-4 border-b border-border">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm"
          />
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
        {filtered.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground text-sm">
            No conversations found.
          </div>
        ) : (
          filtered.map(c => {
            const name = isSenior ? c.juniorName : c.seniorName;
            const photo = isSenior ? c.juniorPhotoURL : c.seniorPhotoURL;
            const initial = name?.[0]?.toUpperCase() || "U";
            const isActive = activeId === c.id;
            
            // Get unread count based on role
            const unreadCount = isSenior ? c.unreadForSenior : c.unreadForJunior;
            
            return (
              <button
                key={c.id}
                onClick={() => onSelect(c.id!)}
                className={`w-full text-left p-3 rounded-2xl flex items-start gap-3 transition-all ${
                  isActive 
                    ? "bg-primary/10 border-primary/20" 
                    : "hover:bg-accent border-transparent"
                } border`}
              >
                <div className="relative shrink-0">
                  {photo ? (
                    <img src={photo} alt={name} className="size-12 rounded-full object-cover" />
                  ) : (
                    <div className="size-12 rounded-full gradient-brand text-white font-bold grid place-items-center text-lg shadow-sm">
                      {initial}
                    </div>
                  )}
                  {c.status === "pending" && <span className="absolute -bottom-1 -right-1 size-4 rounded-full bg-amber-500 border-2 border-card grid place-items-center" />}
                  {c.status === "blocked" && <span className="absolute -bottom-1 -right-1 size-4 rounded-full bg-destructive border-2 border-card grid place-items-center" />}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-semibold text-sm truncate pr-2">{name}</span>
                    <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                      {c.lastMessageAt ? formatDistanceToNow(new Date(c.lastMessageAt as string), { addSuffix: true }) : ""}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground truncate opacity-90">
                    {c.lastMessage}
                  </div>
                  
                  <div className="flex items-center gap-2 mt-2">
                    {c.status === "pending" && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 tracking-wider">NEW</span>
                    )}
                    {c.status === "accepted" && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 tracking-wider flex items-center gap-1">
                        <CheckCircle2 className="size-3" /> OPENED
                      </span>
                    )}
                    {c.status === "blocked" && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-destructive/10 text-destructive tracking-wider flex items-center gap-1">
                        <ShieldBan className="size-3" /> BLOCKED
                      </span>
                    )}
                    
                    {unreadCount > 0 && (
                      <span className="ml-auto text-[10px] font-bold size-5 rounded-full bg-primary text-white grid place-items-center">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
