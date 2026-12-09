import { useQuery } from "@tanstack/react-query";
import { RefreshCw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fetchVendorApplications } from "@/services/adminManagement";

export default function VendorVerificationPage() {
  const query = useQuery({
    queryKey: ["admin", "vendor-applications"],
    queryFn: fetchVendorApplications,
    retry: false,
  });

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">Administration</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Vendor verification</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Review vendor applications and supporting documents before granting vendor privileges.
        This workspace is separate from market price review.
      </p>

      <section className="mt-8 rounded-2xl border border-border bg-white p-6">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-emerald-700" />
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold">Application records are not connected</h2>
            {query.isPending ? (
              <p className="mt-2 text-sm text-muted-foreground">Checking the application service…</p>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {query.error instanceof Error
                  ? query.error.message
                  : "Vendor application records are unavailable until the backend integration is connected."}
              </p>
            )}
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              No applications or document previews are displayed until they can be retrieved
              from the authorized backend. Approval, rejection, and correction requests are
              unavailable in this frontend-only integration.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-5 rounded-full"
              onClick={() => void query.refetch()}
              disabled={query.isFetching}
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${query.isFetching ? "animate-spin" : ""}`} />
              Retry connection
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
