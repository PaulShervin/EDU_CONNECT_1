import { Search, Bell } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useNotifications } from "@/hooks/useNotifications";
import { Link } from "@tanstack/react-router";

export function TopBar({ placeholder = "Search colleges, courses, exams, and more..." }: { placeholder?: string }) {
  const { userData } = useAuth();
  const { unreadCount } = useNotifications();
  const initial = userData?.fullName ? userData.fullName[0].toUpperCase() : "A";
  const photoURL = userData?.photoURL || null;

  return (
    <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border">
      <div className="flex items-center gap-4 px-6 lg:px-8 py-4">
        <div className="flex-1 max-w-3xl mx-auto relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            type="search"
            placeholder={placeholder}
            className="w-full pl-11 pr-16 py-3 rounded-2xl bg-card border border-border text-sm shadow-soft focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-primary/30 transition"
          />
          <kbd className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-mono px-2 py-1 rounded-md bg-muted text-muted-foreground border border-border">⌘K</kbd>
        </div>
        <Link to="/notifications" className="relative size-10 rounded-xl bg-card border border-border grid place-items-center hover:bg-accent transition">
          <Bell className="size-[18px]" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 size-4 grid place-items-center rounded-full bg-destructive text-[10px] font-semibold text-destructive-foreground animate-pulse">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Link>
        <Link to="/profile">
          {photoURL ? (
            <img src={photoURL} alt="Profile" className="size-10 rounded-full object-cover border-2 border-primary/20" />
          ) : (
            <div className="size-10 rounded-full gradient-brand grid place-items-center text-white text-sm font-semibold">{initial}</div>
          )}
        </Link>
      </div>
    </header>
  );
}
