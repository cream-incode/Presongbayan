import { redirect as routerRedirect } from "react-router-dom";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import { UserNotRegistered } from "@/components/auth/UserNotRegistered";
import { authQuery } from "@/lib/AuthContext";

class NotRegisteredError extends Error {}

/** Legacy auth loader retained for route modules; redirects now use React Router. */
export async function requireSignedIn({ context, location }) {
  const { user, error } = await context.queryClient.ensureQueryData(authQuery);
  if (user) return { user };
  if (error?.type === "user_not_registered") throw new NotRegisteredError(error.message);
  const returnTo = encodeURIComponent(location?.href || location?.pathname || "/");
  throw routerRedirect(`/login?returnTo=${returnTo}`);
}

export function AuthGateError({ error }) {
  return error instanceof NotRegisteredError ? <UserNotRegistered /> : <DefaultCatchBoundary error={error} />;
}
