import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Users, Store, Clock, BadgeCheck, XCircle, ClipboardList, Layers, RefreshCw } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { usePrices } from "@/hooks/useCatalog";
import { shortDate, peso } from "@/lib/format";
import PageHeader from "@/components/app/PageHeader";
import StatCard from "@/components/app/StatCard";
import ReliabilityBadge from "@/components/ReliabilityBadge";
import RequireRole from "@/components/auth/RequireRole";

export const Route = createFileRoute("/_authed/admin/")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard — PresyongBayan" },
      { name: "description", content: "Users, price submissions and the review queue at a glance." },
    ],
  }),
  component: AdminDashboardPage,
});

function AdminDashboardPage() {
  return (
    <RequireRole role="admin">
      <AdminDashboard />
    </RequireRole>
  );
}

function AdminDashboard() {
  const { data: prices, isLoading: loadingPrices, isError: pricesError, refetch: refetchPrices, isFetching: fetchingPrices } = usePrices();
  const { data: users, isLoading: loadingUsers, isError: usersError, refetch: refetchUsers, isFetching: fetchingUsers } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const result: unknown = await base44.entities.User.list();
      if (Array.isArray(result)) return result;
      if (result && typeof result === "object" && "items" in result && Array.isArray(result.items)) {
        return result.items;
      }
      throw new Error("The user service returned an unexpected response.");
    },
    retry: false,
  });

  const records = prices ?? [];
  const people = users ?? [];
  const count = (status) => records.filter((record) => record.status === status).length;
  const vendors = people.filter((person) => person.account_type === "vendor").length;
  const customers = people.filter((person) => person.account_type !== "vendor" && person.role !== "admin").length;
  const queue = records.filter((record) => record.status === "pending" || record.status === "needs_update");
  const recent = [...records]
    .sort((a, b) => new Date(b.created_date ?? 0).getTime() - new Date(a.created_date ?? 0).getTime())
    .slice(0, 6);

  return (
    <>
      <PageHeader
        eyebrow="Administrator workspace"
        title="Market data health"
        description="Who is using PresyongBayan, what has been submitted, and what still needs a reviewer."
        actions={
          <Link
            to="/admin/review"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-[hsl(var(--forest-deep))]"
          >
            Open review queue <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Registered users"
            value={loadingUsers ? "Loading..." : usersError ? "Unavailable" : `${people.length}`}
            hint="All accounts on the system"
            icon={Users}
          />
          <StatCard
            label="Customers"
            value={loadingUsers ? "Loading..." : usersError ? "Unavailable" : `${customers}`}
            hint="Household accounts"
            icon={Layers}
          />
          <StatCard
            label="Vendors"
            value={loadingUsers ? "Loading..." : usersError ? "Unavailable" : `${vendors}`}
            hint="Accounts submitting prices"
            icon={Store}
          />
          <StatCard
            label="Price records"
            value={loadingPrices ? "Loading..." : pricesError ? "Unavailable" : `${records.length}`}
            hint="Including rejected submissions"
            icon={ClipboardList}
          />
        </div>

        {usersError && (
          <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-border bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              Account statistics are unavailable because the user list could not be loaded.
            </p>
            <button
              type="button"
              onClick={() => void refetchUsers()}
              disabled={fetchingUsers}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-semibold transition hover:bg-muted disabled:opacity-60"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {fetchingUsers ? "Retrying..." : "Retry"}
            </button>
          </div>
        )}

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Pending review"
            value={loadingPrices ? "Loading..." : pricesError ? "Unavailable" : `${count("pending")}`}
            hint="New submissions waiting"
            icon={Clock}
            accent="text-[#3F5A72]"
          />
          <StatCard
            label="Verified"
            value={loadingPrices ? "Loading..." : pricesError ? "Unavailable" : `${count("verified")}`}
            hint="Approved and visible to buyers"
            icon={BadgeCheck}
            accent="text-emerald-700"
          />
          <StatCard
            label="Rejected"
            value={loadingPrices ? "Loading..." : pricesError ? "Unavailable" : `${count("rejected")}`}
            hint="Not shown as a price"
            icon={XCircle}
            accent="text-[#8E3B31]"
          />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-2xl border border-border bg-white">
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <p className="text-sm font-bold">Review queue</p>
              <span className="rounded-full bg-[#EDF2F7] px-2.5 py-1 text-[11px] font-bold text-[#3F5A72]">
                {loadingPrices ? "Loading..." : pricesError ? "Unavailable" : `${queue.length} waiting`}
              </span>
            </div>
            {loadingPrices ? (
              <p className="px-5 py-10 text-center text-sm text-muted-foreground">
                Loading review submissions...
              </p>
            ) : pricesError ? (
              <div className="px-5 py-8 text-center">
                <p className="text-sm text-muted-foreground">
                  Review submissions are unavailable right now. The queue status cannot be confirmed.
                </p>
                <button
                  type="button"
                  onClick={() => void refetchPrices()}
                  disabled={fetchingPrices}
                  className="mt-3 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-semibold transition hover:bg-muted disabled:opacity-60"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {fetchingPrices ? "Retrying..." : "Retry"}
                </button>
              </div>
            ) : queue.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-muted-foreground">
                The queue is clear. Every submission has been reviewed.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {queue.slice(0, 5).map((record) => (
                  <li key={record.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{record.product_name}</p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {record.vendor_name} | {record.market_name}
                      </p>
                    </div>
                    <ReliabilityBadge status={record.status} />
                  </li>
                ))}
              </ul>
            )}
            <div className="border-t border-border px-5 py-3">
              <Link to="/admin/review" className="text-xs font-semibold text-emerald-800 hover:text-primary">
                Review submissions →
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-white">
            <div className="border-b border-border px-5 py-3.5">
              <p className="text-sm font-bold">Recent activity</p>
            </div>
            <ul className="divide-y divide-border">
              {loadingPrices ? (
                <li className="px-5 py-10 text-center text-sm text-muted-foreground">
                  Loading recent activity...
                </li>
              ) : pricesError ? (
                <li className="px-5 py-8 text-center">
                  <p className="text-sm text-muted-foreground">
                    Recent activity is unavailable because price records could not be loaded.
                  </p>
                  <button
                    type="button"
                    onClick={() => void refetchPrices()}
                    disabled={fetchingPrices}
                    className="mt-3 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-semibold transition hover:bg-muted disabled:opacity-60"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    {fetchingPrices ? "Retrying..." : "Retry"}
                  </button>
                </li>
              ) : recent.length === 0 ? (
                <li className="px-5 py-10 text-center text-sm text-muted-foreground">
                  No activity yet.
                </li>
              ) : (
                recent.map((record) => (
                  <li key={record.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {record.vendor_name} submitted {record.product_name}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {peso(record.price)} {record.unit} | {shortDate(record.submitted_date || record.created_date)}
                      </p>
                    </div>
                    <ReliabilityBadge status={record.status} />
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}