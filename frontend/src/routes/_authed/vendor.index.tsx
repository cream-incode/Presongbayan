import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, ClipboardList, Clock, BadgeCheck, RefreshCw, MapPin } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { myPricesQuery } from "@/hooks/useCatalog";
import { peso, shortDate } from "@/lib/format";
import PageHeader from "@/components/app/PageHeader";
import StatCard from "@/components/app/StatCard";
import ReliabilityBadge from "@/components/ReliabilityBadge";
import VendorGate from "@/components/vendor/VendorGate";

export const Route = createFileRoute("/_authed/vendor/")({
  head: () => ({
    meta: [
      { title: "Vendor Dashboard — PresyongBayan" },
      { name: "description", content: "Track your submitted market prices and their review status." },
    ],
  }),
  component: VendorDashboardPage,
});

function VendorDashboardPage() {
  return (
    <VendorGate>
      <VendorDashboard />
    </VendorGate>
  );
}

function VendorDashboard() {
  const { user } = useAuth();
  const {
    data: records,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useQuery({
    ...myPricesQuery(user?.id ?? ""),
    enabled: Boolean(user?.id),
  });

  const list = records ?? [];
  const count = (status) => list.filter((record) => record.status === status).length;
  const business = user?.business_name || user?.full_name || "Your stall";
  const market = user?.market_name;
  const city = user?.city;

  return (
    <>
      <PageHeader
        eyebrow="Vendor workspace"
        title={business}
        description={
          market
            ? `Submitting prices for ${market}${city ? `, ${city}` : ""}. Every submission is checked by a reviewer before it appears as a verified price.`
            : "Add your market details in your profile so buyers know where your prices come from."
        }
        actions={
          <>
            <Link
              to="/vendor/history"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-5 py-2.5 text-sm font-semibold text-primary transition hover:border-emerald-700/30"
            >
              Submission history
            </Link>
            <Link
              to="/vendor/submit"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-[hsl(var(--forest-deep))]"
            >
              Submit a price <ArrowRight className="h-4 w-4" />
            </Link>
          </>
        }
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Submissions"
            value={isLoading ? "Loading..." : !user?.id || isError ? "Unavailable" : `${list.length}`}
            hint="All prices you have submitted"
            icon={ClipboardList}
          />
          <StatCard
            label="Pending review"
            value={isLoading ? "Loading..." : !user?.id || isError ? "Unavailable" : `${count("pending")}`}
            hint="Waiting for an administrator"
            icon={Clock}
            accent="text-[#3F5A72]"
          />
          <StatCard
            label="Verified"
            value={isLoading ? "Loading..." : !user?.id || isError ? "Unavailable" : `${count("verified")}`}
            hint="Approved and visible to buyers"
            icon={BadgeCheck}
            accent="text-emerald-700"
          />
          <StatCard
            label="Needs update"
            value={isLoading ? "Loading..." : !user?.id || isError ? "Unavailable" : `${count("needs_update")}`}
            hint="Corrections requested by a reviewer"
            icon={RefreshCw}
            accent="text-[#855A18]"
          />
        </div>

        {!market && (
          <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#F0DCB8] bg-[#FBF3E4] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#855A18]" />
              <p className="text-sm leading-relaxed text-[#855A18]">
                You have not added a market yet. Reviewers need a market and city to verify a price.
              </p>
            </div>
            <Link
              to="/profile"
              className="shrink-0 rounded-full border border-[#855A18]/30 px-4 py-2 text-xs font-bold text-[#855A18]"
            >
              Add market details
            </Link>
          </div>
        )}

        <div className="mt-6 rounded-2xl border border-border bg-white">
          <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
            <p className="text-sm font-bold">Recent submissions</p>
            <Link to="/vendor/history" className="text-xs font-semibold text-emerald-800 hover:text-primary">
              View all
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3 p-5">
              {[0, 1, 2].map((key) => (
                <div key={key} className="h-14 animate-pulse rounded-xl bg-secondary/70" />
              ))}
            </div>
          ) : !user?.id ? (
            <div className="px-6 py-14 text-center">
              <p className="text-sm font-semibold">Vendor account unavailable</p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                Sign in with your vendor account to view your price submissions.
              </p>
            </div>
          ) : isError ? (
            <div className="px-6 py-14 text-center">
              <p className="text-sm font-semibold">Submissions unavailable</p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                We couldn't load your price submissions. Please try again.
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                disabled={isFetching}
                className="mt-5 rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-[hsl(var(--pale-sage))] disabled:opacity-60"
              >
                {isFetching ? "Retrying..." : "Retry"}
              </button>
            </div>
          ) : list.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="text-sm font-semibold">No price submissions yet</p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                Submit your first price and it will appear in the administrator&apos;s review queue.
              </p>
              <Link
                to="/vendor/submit"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
              >
                Submit a price
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {list.slice(0, 6).map((record) => (
                <div key={record.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{record.product_name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {record.market_name} · updated {shortDate(record.last_updated)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-sm font-bold text-primary">{peso(record.price)}</p>
                    <ReliabilityBadge status={record.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}