import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Building2, Scale, MessageSquare, Sparkles, Star, Target, Heart, Activity, Bell, Settings, GraduationCap, Crown, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { title: "Dashboard", url: "/dashboard", icon: Home },
  { title: "Explore Colleges", url: "/explore", icon: Building2 },
  { title: "Compare Colleges", url: "/compare", icon: Scale },
  { title: "Talk to Seniors", url: "/seniors", icon: MessageSquare },
  { title: "AI Assistant", url: "/ai", icon: Sparkles, badge: "New" },
  { title: "Reviews", url: "/reviews", icon: Star },
  { title: "Admission Predictor", url: "/predictor", icon: Target },
  { title: "Saved", url: "/saved", icon: Heart },
  { title: "My Activity", url: "/activity", icon: Activity },
  { title: "Notifications", url: "/notifications", icon: Bell, count: 3 },
  { title: "Profile & Settings", url: "/profile", icon: Settings },
];

export function AppSidebar() {
  const pathname = useRouterState({ select: (r) => r.location.pathname });

  return (
    <aside className="hidden lg:flex w-[280px] shrink-0 flex-col border-r border-border bg-sidebar h-screen sticky top-0">
      <div className="px-6 pt-6 pb-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="size-9 rounded-xl gradient-brand grid place-items-center shadow-glow">
            <GraduationCap className="size-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">
            edu<span className="text-gradient-brand">_connect</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5">
        {items.map((item) => {
          const active = pathname === item.url || (item.url !== "/dashboard" && pathname.startsWith(item.url));
          return (
            <Link
              key={item.url}
              to={item.url}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                active
                  ? "gradient-brand text-white shadow-glow"
                  : "text-foreground/70 hover:bg-sidebar-accent hover:text-foreground"
              )}
            >
              <item.icon className="size-[18px] shrink-0" />
              <span className="flex-1">{item.title}</span>
              {item.badge && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-accent text-accent-foreground">
                  {item.badge}
                </span>
              )}
              {item.count && (
                <span className="text-[10px] font-semibold size-5 grid place-items-center rounded-full bg-destructive text-destructive-foreground">
                  {item.count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 pb-3 space-y-3">
        <div className="rounded-2xl p-4 gradient-brand text-white relative overflow-hidden">
          <div className="absolute -top-6 -right-6 size-20 rounded-full bg-white/10" />
          <div className="flex items-center gap-2 text-sm font-semibold relative">
            <Crown className="size-4" /> Upgrade to Premium ✨
          </div>
          <p className="text-xs opacity-90 mt-2 leading-relaxed relative">
            Unlock advanced filters, detailed reports & personalized guidance.
          </p>
          <button className="mt-3 w-full text-sm font-medium bg-white text-primary rounded-lg py-2 relative hover:bg-white/95 transition">
            Upgrade Now →
          </button>
        </div>

        <button className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-sidebar-accent transition">
          <div className="size-9 rounded-full gradient-brand grid place-items-center text-white text-sm font-semibold">A</div>
          <div className="flex-1 text-left">
            <div className="text-sm font-semibold">Arjun R.</div>
            <div className="text-xs text-muted-foreground">Aspirant</div>
          </div>
          <ChevronDown className="size-4 text-muted-foreground" />
        </button>
      </div>
    </aside>
  );
}
