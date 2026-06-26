import type { Message } from "@/types/chat";
import { format } from "date-fns";

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
}

export function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  if (message.type === "system") {
    return (
      <div className="flex justify-center my-4">
        <div className="bg-muted px-4 py-1.5 rounded-full text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
          {message.text}
        </div>
      </div>
    );
  }

  const time = message.createdAt ? format(new Date(message.createdAt as string), "HH:mm") : "";

  return (
    <div className={`flex w-full ${isOwn ? "justify-end" : "justify-start"} mb-4`}>
      <div 
        className={`max-w-[75%] lg:max-w-[60%] flex flex-col ${
          isOwn ? "items-end" : "items-start"
        }`}
      >
        <div 
          className={`px-4 py-2.5 rounded-2xl relative ${
            isOwn 
              ? "gradient-brand text-white rounded-br-sm shadow-glow-sm" 
              : "bg-card border border-border rounded-bl-sm shadow-soft"
          }`}
        >
          <div className={`text-sm leading-relaxed ${isOwn ? "text-white" : "text-foreground"}`}>
            {message.text}
          </div>
          <div 
            className={`text-[9px] mt-1 flex items-center justify-end gap-1 ${
              isOwn ? "text-white/70" : "text-muted-foreground"
            }`}
          >
            {time}
          </div>
        </div>
      </div>
    </div>
  );
}
