import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "./GoogleIcon";
import { returnToSearch } from "@/lib/authReturnTo";
import { base44 } from "@/api/base44Client";

// Small pieces the auth pages share.

export function AuthError({ children }) {
  if (!children) return null;
  return (
    <div role="alert" className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
      {children}
    </div>
  );
}

export function SubmitButton({ busy, busyLabel, unavailable = false, unavailableLabel = "Currently unavailable", children, ...props }) {
  return (
    <Button type="submit" className="h-12 w-full font-medium" disabled={busy || unavailable} {...props}>
      {busy ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
          {busyLabel}
        </>
      ) : unavailable ? (
        unavailableLabel
      ) : (
        children
      )}
    </Button>
  );
}

export function GoogleButton({ returnTo, onError }) {
  function handleGoogleSignIn() {
    try {
      base44.auth.loginWithProvider("google", returnTo || "/");
    } catch (error) {
      onError?.(error instanceof Error ? error.message : "Unable to start Google sign-in.");
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="mb-6 h-12 w-full text-sm font-medium"
      onClick={handleGoogleSignIn}
      aria-label="Continue with Google"
    >
      <GoogleIcon className="mr-2 h-5 w-5" />
      Continue with Google
    </Button>
  );
}

export function OrDivider() {
  return (
    <div className="relative mb-6">
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t border-border" />
      </div>
      <div className="relative flex justify-center text-xs uppercase">
        <span className="bg-card px-3 text-muted-foreground">or</span>
      </div>
    </div>
  );
}

// A link between auth screens that carries the way back (?returnTo=) along.
export function AuthLink({ to, returnTo, className = "font-medium text-primary hover:underline", children }) {
  return (
    <Link to={`${to}${Object.keys(returnToSearch(returnTo)).length ? `?returnTo=${encodeURIComponent(returnTo)}` : ""}`} className={className}>
      {children}
    </Link>
  );
}
