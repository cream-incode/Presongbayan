import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useMemo } from "react";
import { currentUrl } from "@/lib/authReturnTo";

// Authentication remains unavailable until the backend integration is ready.
// Never treat a visitor as signed in without a verified backend session.
export const authQuery = queryOptions({
  queryKey: ["auth", "me"],
  queryFn: async () => ({ user: null, error: null }),
  staleTime: Infinity,
  retry: false,
});

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const { data, error, isPending } = useQuery(authQuery);

  const value = useMemo(
    () => ({
      user: data?.user ?? null,
      isAuthenticated: false,
      isLoadingAuth: isPending,
      authError: data?.error ?? (error
        ? { type: "unknown", message: error.message ?? "Failed to load session" }
        : null),
      refresh: () => queryClient.fetchQuery({ ...authQuery, staleTime: 0 }),
      logout: () => {
        queryClient.setQueryData(authQuery.queryKey, { user: null, error: null });
        window.location.assign("/login");
      },
      navigateToLogin: () => {
        window.location.assign(`/login?returnTo=${encodeURIComponent(currentUrl())}`);
      },
    }),
    [data, error, isPending, queryClient],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}