import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowLeft,
  ClipboardList,
  Search,
  ShieldAlert,
  Users,
} from "lucide-react";
import { useDemoStore } from "@/features/demo/demoStore";

type ActivityFilter = "all" | "applications" | "accounts";

function formatTimestamp(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getCategory(action: string): Exclude<ActivityFilter, "all"> | "other" {
  const normalized = action.toLowerCase();

  if (normalized.includes("application")) return "applications";
  if (normalized.includes("account")) return "accounts";

  return "other";
}

export default function DemoActivityLogPage() {
  const { data, selectedDemoUser } = useDemoStore();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ActivityFilter>("all");

  const filteredActivity = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return [...data.activity]
      .filter((event) => {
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
  }, [data.activity, query, category]);

  const applicationCount = data.activity.filter(
    (event) => getCategory(event.action) === "applications",
  ).length;

  const accountCount = data.activity.filter(
    (event) => getCategory(event.action) === "accounts",
  ).length;

  if (selectedDemoUser?.role !== "admin") {
    return (
      <main className="min-h-screen bg-background px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-6 w-6 text-amber-600" />
            <h1 className="font-heading text-xl font-bold text-foreground">
              Administrator preview required
            </h1>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Select the fictional Demo Administrator identity in the demo
            workspace to access the sample activity log.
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
            Demo mode · Local sample records
          </span>
        </div>

        <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
              <Activity className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
                Admin preview
              </p>
              <h1 className="mt-1 font-heading text-2xl font-bold text-foreground">
                Activity log
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Review actions recorded while using this browser-based
                PresyongBayan demo. Events come from the existing sample
                application and account workflows.
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900">
            <strong>Demo audit preview.</strong> These records are stored
            locally in this browser. They are not a production audit trail
            and do not represent real user activity.
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-background p-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Activity className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wide">
                  Total events
                </span>
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">
                {data.activity.length}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background p-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <ClipboardList className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wide">
                  Application events
                </span>
              </div>
              <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">
                {applicationCount}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background p-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Users className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wide">
                  Account events
                </span>
              </div>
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
                placeholder="Search actor, action, target, or details..."
                aria-label="Search activity log"
                className="h-11 w-full rounded-xl border border-border bg-background pl-10 pr-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
            </div>
            <select
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as ActivityFilter)
              }
              aria-label="Filter activity category"
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            >
              <option value="all">All activity</option>
              <option value="applications">Application events</option>
              <option value="accounts">Account events</option>
            </select>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Recorded events
            </h2>
            <p className="text-xs text-muted-foreground">
              Newest first · {filteredActivity.length} shown
            </p>
          </div>

          {filteredActivity.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-border px-5 py-12 text-center">
              <Activity className="mx-auto h-8 w-8 text-muted-foreground/60" />
              <h3 className="mt-3 font-semibold text-foreground">
                No activity found
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {data.activity.length === 0
                  ? "Actions from the demo workflows will appear here."
                  : "Try another search term or change the activity filter."}
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {filteredActivity.map((event) => (
                <article
                  key={event.id}
                  className="rounded-xl border border-border bg-background p-4 sm:p-5"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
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
                    </div>
                    <div className="shrink-0 rounded-lg border border-border px-3 py-2 sm:min-w-36">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                        Actor
                      </p>
                      <p className="mt-1 text-sm font-semibold text-foreground">
                        {event.actor}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 border-t border-border pt-3">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                      Target reference
                    </p>
                    <p className="mt-1 break-all font-mono text-xs text-muted-foreground">
                      {event.target}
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
