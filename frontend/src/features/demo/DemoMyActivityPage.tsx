import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowLeft,
  Search,
  ShieldAlert,
} from "lucide-react";
import { useDemoStore } from "@/features/demo/demoStore";

type ActivityFilter = "all" | "applications" | "accounts";

function formatTimestamp(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Unknown date";

  return new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getCategory(action: string): "applications" | "accounts" | "other" {
  const normalized = action.toLowerCase();

  if (normalized.includes("application")) return "applications";
  if (normalized.includes("account")) return "accounts";

  return "other";
}

export default function DemoMyActivityPage() {
  const { data, selectedDemoUser } = useDemoStore();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ActivityFilter>("all");

  const personalActivity = useMemo(() => {
    if (!selectedDemoUser) return [];

    const applicationIds = new Set(
      data.applications
        .filter((application) => application.applicantUserId === selectedDemoUser.id)
        .map((application) => application.id),
    );

    const normalizedQuery = query.trim().toLowerCase();

    return data.activity
      .filter((event) => {
        const belongsToUser =
          event.actor === selectedDemoUser.name ||
          event.target === selectedDemoUser.id ||
          applicationIds.has(event.target);

        if (!belongsToUser) return false;

        const matchesQuery =
          !normalizedQuery ||
          event.actor.toLowerCase().includes(normalizedQuery) ||
          event.action.toLowerCase().includes(normalizedQuery) ||
          event.target.toLowerCase().includes(normalizedQuery) ||
          event.details.toLowerCase().includes(normalizedQuery);

        const eventCategory = getCategory(event.action);
        const matchesCategory =
          category === "all" || eventCategory === category;

        return matchesQuery && matchesCategory;
      })
      .sort(
        (a, b) =>
          new Date(b.occurredAt).getTime() -
          new Date(a.occurredAt).getTime(),
      );
  }, [data.activity, data.applications, selectedDemoUser, query, category]);

  if (
    !selectedDemoUser ||
    (selectedDemoUser.role !== "customer" &&
      selectedDemoUser.role !== "vendor")
  ) {
    return (
      <main className="min-h-screen bg-background px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-6 w-6 text-amber-600" />
            <h1 className="font-heading text-xl font-bold text-foreground">
              Customer or vendor preview required
            </h1>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            My Activity is a personal history for customer and vendor demo
            identities. Select one in the demo workspace to continue.
          </p>
          <Link
            to="/demo"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to demo workspace
          </Link>
        </div>
      </main>
    );
  }

  const applicationCount = personalActivity.filter(
    (event) => getCategory(event.action) === "applications",
  ).length;

  const accountCount = personalActivity.filter(
    (event) => getCategory(event.action) === "accounts",
  ).length;

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/demo"
            className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to demo workspace
          </Link>
          <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-800">
            Demo mode · Personal history
          </span>
        </div>

        <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
              <Activity className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
                {selectedDemoUser.role} preview
              </p>
              <h1 className="mt-1 font-heading text-2xl font-bold text-foreground">
                My activity
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Your recorded actions and events related to your own demo
                applications, including administrator decisions.
              </p>
              <p className="mt-2 text-sm font-semibold text-foreground">
                {selectedDemoUser.name}
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900">
            <strong>Personal demo history.</strong> Only records associated
            with this selected sample identity are displayed. These records
            are stored locally and are not a production account history.
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-background p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                My events
              </p>
              <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">
                {personalActivity.length}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Application events
              </p>
              <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">
                {applicationCount}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Account events
              </p>
              <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">
                {accountCount}
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search your activity..."
                aria-label="Search my activity"
                className="h-11 w-full rounded-xl border border-border bg-background pl-10 pr-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
            </div>
            <select
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as ActivityFilter)
              }
              aria-label="Filter personal activity"
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            >
              <option value="all">All my activity</option>
              <option value="applications">Application events</option>
              <option value="accounts">Account events</option>
            </select>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Your history
            </h2>
            <p className="text-xs text-muted-foreground">
              Newest first · {personalActivity.length} shown
            </p>
          </div>

          {personalActivity.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-border px-5 py-12 text-center">
              <Activity className="mx-auto h-8 w-8 text-muted-foreground/60" />
              <h3 className="mt-3 font-semibold text-foreground">
                No personal activity yet
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Actions associated with this demo identity will appear here
                when they are recorded.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {personalActivity.map((event) => (
                <article
                  key={event.id}
                  className="rounded-xl border border-border bg-background p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-primary">
                      {getCategory(event.action) === "applications"
                        ? "Application"
                        : getCategory(event.action) === "accounts"
                          ? "Account"
                          : "Other"}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatTimestamp(event.occurredAt)}
                    </span>
                  </div>
                  <h3 className="mt-2 font-semibold text-foreground">
                    {event.action}
                  </h3>
                  <p className="mt-1 break-words text-sm leading-relaxed text-muted-foreground">
                    {event.details}
                  </p>
                  <div className="mt-4 border-t border-border pt-3">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                      Recorded by
                    </p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {event.actor}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
