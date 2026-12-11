import { Link } from "react-router-dom";
import { Store, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";

export default function VendorGate({ children }) {
  const { user, isLoadingAuth } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-20 sm:px-6">
        <div className="animate-pulse rounded-3xl border border-border bg-white p-8">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-secondary" />
          <div className="mx-auto mt-6 h-6 w-64 rounded bg-secondary" />
          <div className="mx-auto mt-3 h-4 w-full max-w-md rounded bg-secondary" />
        </div>
      </div>
    );
  }

  if (user?.account_type === "vendor") {
    return children;
  }

  const authenticated = Boolean(user);

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-20 sm:px-6">
      <div className="rounded-3xl border border-border bg-white p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[hsl(var(--pale-sage))] text-primary">
          {authenticated ? (
            <Store className="h-6 w-6" strokeWidth={1.7} />
          ) : (
            <ShieldCheck className="h-6 w-6" strokeWidth={1.7} />
          )}
        </span>

        <h1 className="mt-6 text-2xl font-bold">
          {authenticated
            ? "Vendor access requires approval"
            : "Sign in to access vendor tools"}
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          {authenticated
            ? "Vendor tools are available only to accounts approved by a PresyongBayan administrator. Submit a vendor application to begin the verification process. Applying does not grant vendor privileges."
            : "You need an authenticated PresyongBayan account before you can apply for vendor access or use vendor tools."}
        </p>

        <Button asChild className="mt-7 rounded-full">
          <Link to={authenticated ? "/vendor/apply" : "/login"}>
            {authenticated ? "Apply to become a vendor" : "Sign in"}
          </Link>
        </Button>
      </div>
    </div>
  );
}
