import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useMemo } from "react";
import { Base44Error } from "@base44/sdk";
import { base44 } from "@/api/base44Client";
import { currentUrl } from "@/lib/authReturnTo";

function getAuthError(error: unknown) {
  if (error instanceof Base44Error) {
    const code = String(error.code || "").toLowerCase();
    const dataType = String(
      error.data?.extra_data?.reason ||
        error.data?.type ||
        error.data?.error ||
        "",
    ).toLowerCase();

    if (code === "user_not_registered" || dataType === "user_not_registered") {
      return {
        type: "user_not_registered",
        message: error.message || "This account is not registered for this application.",
      };
    }

    return {
      type: "unknown",
      message: error.message || "Unable to verify your account.",
    };
  }

  return {
    type: "unknown",
    message: error instanceof Error ? error.message : "Unable to verify your account.",
  };
}

export const authQuery = queryOptions({
  queryKey: ["auth", "me"],
  queryFn: async () => {
    if (!base44.auth.hasToken()) {
      return { user: null, error: null };
    }

    try {
      const authenticated = await base44.auth.isAuthenticated();

      if (!authenticated) {
        return { user: null, error: null };
      }

      const user = await base44.auth.me();
      return { user, error: null };
    } catch (error) {
      return { user: null, error: getAuthError(error) };
    }
  },
  staleTime: 60_000,
  retry: false,
});

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const { data, error, isPending } = useQuery(authQuery);

  const value = useMemo(
    () => ({
      user: data?.user ?? null,
      isAuthenticated: Boolean(data?.user),
      isLoadingAuth: isPending,
      authError: data?.error ?? (error ? getAuthError(error) : null),
      refresh: () => queryClient.fetchQuery({ ...authQuery, staleTime: 0 }),
      logout: () => base44.auth.logout("/login"),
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
