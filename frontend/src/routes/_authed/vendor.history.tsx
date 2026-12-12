import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createFileRoute } from "@tanstack/react-router";
import { FileClock } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { myPricesQuery } from "@/hooks/useCatalog";
import PageHeader from "@/components/app/PageHeader";
import VendorGate from "@/components/vendor/VendorGate";
import VendorHistoryRow from "@/components/vendor/VendorHistoryRow";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/vendor/history")({
  head: () => ({
    meta: [
      { title: "Submission History - PresyongBayan" },
      { name: "description", content: "Every price you submitted, with its review status and reviewer notes." },
    ],
  }),
  component: VendorHistoryPage,
});

function VendorHistoryPage() {
  return (
    <VendorGate>
      <VendorHistory />
    </VendorGate>
  );
}

function VendorHistory() {
  const { user } = useAuth();
  const {
    data: records,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    ...myPricesQuery(user?.id ?? ""),
    enabled: Boolean(user?.id),
  });
  const list = records ?? [];

  const byStatus = (status) => list.filter((record) => record.status === status).length;

  return (
    <>
      <PageHeader
        eyebrow="Vendor workspace"
        title="Submission history"
        description="Follow every price you have sent in, including what reviewers asked you to correct."
        actions={
          <Button asChild className="rounded-full">
            <Link to="/vendor/submit">Submit a new price</Link>
          </Button>
        }
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap gap-2">
          {[
            ["Total", list.length],
            ["Pending", byStatus("pending")],
            ["Verified", byStatus("verified")],
            ["Needs update", byStatus("needs_update")],
            ["Rejected", byStatus("rejected")],
          ].map(([label, value]) => (
            <span
              key={label}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3.5 py-1.5 text-xs font-semibold text-muted-foreground"
            >
              {label}
              <span className="font-bold text-foreground">{value}</span>
            </span>
          ))}
        </div>

        <div className="rounded-2xl border border-border bg-white">
          {!user?.id ? (
            <div className="px-6 py-16 text-center">
              <h2 className="text-lg font-bold">Vendor account unavailable</h2>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                We could not identify your vendor account. Please sign in again before viewing your submission history.
              </p>
              <Button asChild className="mt-6 rounded-full">
                <Link to="/login">Sign in</Link>
              </Button>
            </div>
          ) : isLoading ? (
            <div className="space-y-3 p-5">
              {[0, 1, 2, 3].map((key) => (
                <div key={key} className="h-16 animate-pulse rounded-xl bg-secondary/70" />
              ))}
            </div>
          ) : isError ? (
            <div className="px-6 py-16 text-center">
              <h2 className="text-lg font-bold">Unable to load submission history</h2>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                Your submissions could not be retrieved. Your existing records have not been changed.
              </p>
              <Button
                className="mt-6 rounded-full"
                onClick={() => void refetch()}
                disabled={isFetching}
              >
                {isFetching ? "Retrying..." : "Try again"}
              </Button>
            </div>
          ) : list.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[hsl(var(--pale-sage))] text-primary">
                <FileClock className="h-5 w-5" strokeWidth={1.7} />
              </span>
              <h2 className="mt-5 text-lg font-bold">Nothing submitted yet</h2>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                Your first submission will appear here with its review status. Available edit and withdrawal actions depend on its current review status.
              </p>
              <Button asChild className="mt-6 rounded-full">
                <Link to="/vendor/submit">Submit a price</Link>
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {list.map((record) => (
                <VendorHistoryRow key={record.id} record={record} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
