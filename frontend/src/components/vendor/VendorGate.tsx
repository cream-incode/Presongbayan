import { useState } from "react";
import { Store } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";

export default function VendorGate({ children }) {
  const { user, refresh } = useAuth();
  const [busy, setBusy] = useState(false);

  if (user?.account_type === "vendor") return children;

  const enable = async () => {
    setBusy(true);
    await base44.auth.updateMe({ account_type: "vendor" });
    await refresh();
    setBusy(false);
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-20 sm:px-6">
      <div className="rounded-3xl border border-border bg-white p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[hsl(var(--pale-sage))] text-primary">
          <Store className="h-6 w-6" strokeWidth={1.7} />
        </span>
        <h1 className="mt-6 text-2xl font-bold">Vendor tools need a vendor account</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          Your account is currently set up as a customer. Turning on vendor tools lets you submit market prices,
          follow their review status and keep your stall&apos;s records current. You can switch back any time
          from your profile.
        </p>
        <Button className="mt-7 rounded-full" onClick={enable} disabled={busy}>
          {busy ? "Setting up…" : "Enable vendor tools"}
        </Button>
      </div>
    </div>
  );
}