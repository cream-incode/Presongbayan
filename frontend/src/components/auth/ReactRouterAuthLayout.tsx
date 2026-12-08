import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import SiteLayout from "@/components/layout/SiteLayout";
import { UserNotRegistered } from "@/components/auth/UserNotRegistered";

export default function ReactRouterAuthLayout() {
  const { user, isLoadingAuth, authError } = useAuth();
  const location = useLocation();
  if (isLoadingAuth) return <div className="min-h-screen bg-background" aria-busy="true" />;
  if (authError?.type === "user_not_registered") return <UserNotRegistered />;
  if (authError) return <div className="mx-auto max-w-2xl px-6 py-20">Unable to load your session. Please try again.</div>;
  if (!user) return <Navigate to={`/login?returnTo=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  return <SiteLayout><Outlet /></SiteLayout>;
}
