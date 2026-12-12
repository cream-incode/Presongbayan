import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";

export default function RequireRole({ role = "admin", children }) {
  const { user, isLoadingAuth } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-8 w-52 animate-pulse rounded-lg bg-secondary" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((key) => (
            <div key={key} className="h-28 animate-pulse rounded-2xl bg-secondary" />
          ))}
        </div>
      </div>
    );
  }

  if (user?.role !== role) {
    const roleLabel =
      role === "admin"
        ? "administrator"
        : role === "vendor"
          ? "verified vendor"
          : String(role);
    const roleTitle = roleLabel.charAt(0).toUpperCase() + roleLabel.slice(1);

    return (
      <div className="mx-auto w-full max-w-xl px-4 py-24 text-center sm:px-6">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-border bg-white text-[#8E3B31]">
          <ShieldAlert className="h-6 w-6" strokeWidth={1.7} />
        </span>
        <h1 className="mt-6 text-2xl font-bold">{roleTitle} access required</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          This area is restricted to accounts with the {roleLabel} role. If you believe you
          should have access, please contact a PresyongBayan administrator.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
          <Button asChild className="rounded-full">
            <Link to="/compare">Back to price comparison</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/">Go to homepage</Link>
          </Button>
        </div>
      </div>
    );
  }

  return children;
}