import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createFileRoute } from "@tanstack/react-router";
import { BadgeCheck, CircleSlash, RefreshCw, Inbox } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { usePrices } from "@/hooks/useCatalog";
import { isoDaysAgo, peso, shortDate } from "@/lib/format";
import PageHeader from "@/components/app/PageHeader";
import ReliabilityBadge from "@/components/ReliabilityBadge";
import RequireRole from "@/components/auth/RequireRole";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authed/admin/review")({
  head: () => ({
    meta: [
      { title: "Price Review — PresyongBayan" },
      { name: "description", content: "Approve, reject or request corrections on submitted market prices." },
    ],
  }),
  component: AdminReviewPage,
});

function AdminReviewPage() {
  return (
    <RequireRole role="admin">
      <AdminReview />
    </RequireRole>
  );
}

function AdminReview() {
  const { user } = useAuth();
  const { data: prices, isLoading, isError, refetch } = usePrices();
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState(null);
  const [note, setNote] = useState("");

  const records = prices ?? [];
  const queue = records
    .filter((record) => record.status === "pending" || record.status === "needs_update")
    .sort((a, b) => new Date(a.submitted_date ?? a.created_date ?? 0).getTime() - new Date(b.submitted_date ?? b.created_date ?? 0).getTime());

  const selected = queue.find((record) => record.id === selectedId) ?? queue[0] ?? null;
  const history = selected
    ? records
        .filter((record) => record.product_id === selected.product_id)
        .sort((a, b) => new Date(b.last_updated ?? 0).getTime() - new Date(a.last_updated ?? 0).getTime())
    : [];

  useEffect(() => {
    setNote(selected?.review_note ?? "");
  }, [selected?.id, selected?.review_note]);

  const review = useMutation<void, Error, { status: "verified" | "needs_update" | "rejected" }>({
    mutationFn: ({ status }) =>
      base44.entities.PriceRecord.update(selected.id, {
        status,
        review_note: note.trim(),
        reviewed_by: user?.full_name || user?.email || "Administrator",
        reviewed_date: isoDaysAgo(0),
        last_updated: status === "verified" ? isoDaysAgo(0) : selected.last_updated,
      }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["prices"] });
      setSelectedId(null);
      setNote("");
      toast.success(
        variables.status === "verified"
          ? "Price verified and published"
          : variables.status === "needs_update"
            ? "Correction requested"
            : "Submission rejected",
      );
    },
    onError: () => toast.error("Could not update that submission."),
  });

  return (
    <>
      <PageHeader
        eyebrow="Administrator workspace"
        title="Price review"
        description="Check the product, the unit and the market before approving. Verified prices are the only ones buyers are told to trust."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
            to="/admin"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-5 py-2.5 text-sm font-semibold text-primary transition hover:border-emerald-700/30"
          >
            Back to dashboard
          </Link>
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-5 py-2.5 text-sm font-semibold text-primary transition hover:border-emerald-700/30 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        }
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="grid gap-4 lg:grid-cols-[20rem_1fr]">
            <div className="h-80 animate-pulse rounded-2xl bg-secondary/70" />
            <div className="h-80 animate-pulse rounded-2xl bg-secondary/50" />
          </div>
        ) : isError ? (
          <div className="rounded-2xl border border-[#EFD3CE] bg-white px-6 py-16 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#FBEDEA] text-[#8E3B31]">
              <RefreshCw className="h-5 w-5" />
            </span>
            <h2 className="mt-5 text-lg font-bold">Could not load price submissions</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              The review queue could not be retrieved. Its current status is unknown; please try again.
            </p>
            <Button className="mt-6 rounded-full" onClick={() => void refetch()}>
              <RefreshCw className="mr-2 h-4 w-4" /> Try again
            </Button>
          </div>
        ) : queue.length === 0 ? (
          <div className="rounded-2xl border border-border bg-white px-6 py-16 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#E8F4EB] text-[#1B5B3B]">
              <BadgeCheck className="h-5 w-5" strokeWidth={1.8} />
            </span>
            <h2 className="mt-5 text-lg font-bold">Queue is clear</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Every submission has been reviewed. New vendor submissions will appear here immediately.
            </p>
            <Button asChild className="mt-6 rounded-full" variant="outline">
              <Link to="/vendor/submit">Try the vendor submission form</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[20rem_1fr] lg:items-start">
            <div className="rounded-2xl border border-border bg-white">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <p className="text-sm font-bold">Waiting for review</p>
                <span className="rounded-full bg-[#EDF2F7] px-2 py-0.5 text-[11px] font-bold text-[#3F5A72]">
                  {queue.length}
                </span>
              </div>
              <ul className="max-h-[28rem] divide-y divide-border overflow-y-auto">
                {queue.map((record) => (
                  <li key={record.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(record.id)}
                      className={`w-full px-4 py-3 text-left transition ${
                        selected?.id === record.id ? "bg-[hsl(var(--pale-sage))]" : "hover:bg-[hsl(var(--ivory))]"
                      }`}
                    >
                      <p className="truncate text-sm font-semibold">{record.product_name}</p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {record.vendor_name} · {record.market_name}
                      </p>
                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-primary">{peso(record.price)}</span>
                        <ReliabilityBadge status={record.status} />
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-border bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-emerald-800">
                      Submission under review
                    </p>
                    <h2 className="mt-1 font-heading text-xl font-extrabold">{selected.product_name}</h2>
                    <p className="text-sm text-muted-foreground">
                      {selected.vendor_name} · {selected.market_name}
                      {selected.city ? `, ${selected.city}` : ""}
                    </p>
                  </div>
                  <ReliabilityBadge status={selected.status} />
                </div>

                <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    ["Price", peso(selected.price)],
                    ["Unit", selected.unit],
                    ["Submitted", shortDate(selected.submitted_date)],
                    ["Last updated", shortDate(selected.last_updated)],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl bg-[hsl(var(--ivory))] p-3">
                      <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                        {label}
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-foreground">{value}</dd>
                    </div>
                  ))}
                </dl>

                {selected.notes && (
                  <p className="mt-4 rounded-xl bg-[hsl(var(--pale-sage))] p-3 text-xs leading-relaxed text-primary/80">
                    <span className="font-bold">Vendor note:</span> {selected.notes}
                  </p>
                )}

                <div className="mt-5">
                  <label htmlFor="review-note" className="text-xs font-semibold text-muted-foreground">
                    Review note (shown to the vendor)
                  </label>
                  <Textarea
                    id="review-note"
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="e.g. unit should be per kg, not per sack"
                    className="mt-1.5 min-h-[80px] rounded-xl text-sm"
                  />
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  <Button
                    className="rounded-full"
                    onClick={() => review.mutate({ status: "verified" })}
                    disabled={review.isPending || !selected}
                  >
                    <BadgeCheck className="mr-1.5 h-4 w-4" /> Approve &amp; verify
                  </Button>
                  <Button
                    variant="outline"
                    className="rounded-full border-[#F0DCB8] text-[#855A18] hover:bg-[#FBF3E4]"
                    onClick={() => review.mutate({ status: "needs_update" })}
                    disabled={review.isPending || !selected}
                  >
                    <RefreshCw className="mr-1.5 h-4 w-4" /> Request correction
                  </Button>
                  <Button
                    variant="outline"
                    className="rounded-full border-[#EFD3CE] text-[#8E3B31] hover:bg-[#FBEDEA]"
                    onClick={() => review.mutate({ status: "rejected" })}
                    disabled={review.isPending || !selected}
                  >
                    <CircleSlash className="mr-1.5 h-4 w-4" /> Reject
                  </Button>
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                  Approving marks the record Verified and updates its last-updated date. Rejected records are
                  hidden from buyers but stay in the vendor&apos;s history.
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-white">
                <div className="border-b border-border px-5 py-3.5">
                  <p className="text-sm font-bold">Submission history · {selected.product_name}</p>
                </div>
                <ul className="divide-y divide-border">
                  {history.length === 0 && (
                    <li className="flex items-center gap-2 px-5 py-8 text-sm text-muted-foreground">
                      <Inbox className="h-4 w-4" /> No other records for this product.
                    </li>
                  )}
                  {history.map((record) => (
                    <li key={record.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {record.vendor_name} · {record.market_name}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {peso(record.price)} {record.unit} · updated {shortDate(record.last_updated)}
                        </p>
                      </div>
                      <ReliabilityBadge status={record.status} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}