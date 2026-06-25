import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { AppSidebar } from "@/components/AppSidebar";
import { TopBar } from "@/components/TopBar";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

function AppLayout() {
  const { user, userData, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        navigate({ to: "/signup" });
      } else if (userData && !userData.onboardingCompleted) {
        // Route to correct onboarding based on role
        if (userData.role === "senior") {
          navigate({ to: "/senior-onboarding" });
        } else {
          navigate({ to: "/onboarding" });
        }
      } else if (userData?.onboardingCompleted && userData?.role === "senior") {
        // Seniors should be on /senior-dashboard, not /dashboard
        const path = window.location.pathname;
        if (path === "/dashboard") {
          navigate({ to: "/senior-dashboard" });
        }
      }
    }
  }, [user, userData, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="size-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground animate-pulse">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!user || (userData && !userData.onboardingCompleted)) {
    return null;
  }

  return (
    <div className="min-h-screen flex w-full bg-background">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 px-6 lg:px-8 py-6 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

