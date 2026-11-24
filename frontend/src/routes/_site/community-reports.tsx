import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Megaphone, ShieldCheck } from "lucide-react";
import PageHeader from "@/components/app/PageHeader";
import ReportForm, { REPORT_TYPES } from "@/components/reports/ReportForm";
import ReportCard from "@/components/reports/ReportCard";
import { useAuth } from "@/lib/AuthContext";
import { useReports } from "@/hooks/useCommunity";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";

export const Route = createFileRoute("/_site/community-reports")({
  head: () => ({
    meta: [
      { title: "Community Reports — PresyongBayan" },
      {
        name: "description",
        content:
          "See and submit reports about price inaccuracies, closed stalls and market incidents so every listed price stays trustworthy.",
      },
    ],
  }),
  component: CommunityReportsPage,
});

const STATUS_FILTERS = [
  { value: "all", label: "All reports" },
  { value: "open", label: "Open" },
  { value: "investigating", label: "Investigating" },
  { value: "resolved", label: "Resolved" },
];

function CommunityReportsPage() {
  const { user, isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const { data: reports = [], isLoading } = useReports();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("all");
  const [type, setType] = useState("all");

  const filtered = useMemo(
    () =>
      reports.filter(
        (report) =>
          (status === "all" || report.status === status) && (type === "all" || report.report_type === type),
      ),
    [reports, status, type],
  );

  const counts = useMemo(
    () => ({
      total: reports.length,
      open: reports.filter((report) => report.status === "open").length,
      resolved: reports.filter((report) => report.status === "resolved").length,
    }),
    [reports],
  );

  return (
    <>
      <PageHeader
        eyebrow="Community"
        title="Report a price that no longer matches the stall."
        description="Reports are read by the review team and by other households. Every confirmed report updates a price record, so the next buyer sees the corrected figure."
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-white p-5">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
              <Megaphone className="h-3.5 w-3.5" /> Reports filed
            </p>
            <p className="mt-2 font-heading text-2xl font-extrabold">{counts.total}</p>
          </div>
          <div className="rounded-2xl border border-border bg-white p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">Waiting for review</p>
            <p className="mt-2 font-heading text-2xl font-extrabold text-[#855A18]">{counts.open}</p>
          </div>
          <div className="rounded-2xl border border-border bg-white p-5">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
              <CheckCircle2 className="h-3.5 w-3.5" /> Resolved
            </p>
            <p className="mt-2 font-heading text-2xl font-extrabold text-emerald-700">{counts.resolved}</p>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-start">
          <div>
            <div className="flex flex-wrap gap-1.5">
              {STATUS_FILTERS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setStatus(option.value)}
                  className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                    status === option.value
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-white text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="mt-3">
              <select
                value={type}
                onChange={(event) => setType(event.target.value)}
                className="h-10 w-full rounded-full border border-border bg-white px-4 text-xs font-semibold text-foreground sm:w-72"
                aria-label="Filter by report type"
              >
                <option value="all">Every report type</option>
                {REPORT_TYPES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-5 space-y-3">
              {isLoading ? (
                [0, 1, 2, 3].map((key) => (
                  <div key={key} className="h-40 animate-pulse rounded-2xl border border-border bg-secondary/60" />
                ))
              ) : filtered.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-14 text-center">
                  <h2 className="text-lg font-bold">No reports match that filter</h2>
                  <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                    Try another status or type. You can file the first report for this issue on the right.
                  </p>
                </div>
              ) : (
                filtered.map((report) => <ReportCard key={report.id} report={report} />)
              )}
            </div>
          </div>

          <div className="space-y-4 lg:sticky lg:top-24">
            {isLoadingAuth ? (
              <div className="h-72 animate-pulse rounded-2xl border border-border bg-secondary/60" />
            ) : isAuthenticated ? (
              <ReportForm
                onCreated={() => {
                  queryClient.invalidateQueries({ queryKey: ["community-reports"] });
                }}
              />
            ) : (
              <div className="rounded-2xl border border-border bg-white p-6">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[hsl(var(--pale-sage))] text-primary">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <h2 className="mt-4 text-lg font-bold">Sign in to submit a report</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Anyone can read the reports below. Signing in links a report to your account so the review
                  team can follow up and you can track the resolution.
                </p>
                <Button className="mt-5 w-full rounded-full" onClick={navigateToLogin}>
                  Sign in to report
                </Button>
              </div>
            )}

            <div className="rounded-2xl border border-emerald-700/15 bg-[hsl(var(--pale-sage))] p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-800">
                What makes a useful report
              </p>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-primary/80">
                <li>• Name the market and, if you can, the stall.</li>
                <li>• Tell us the price you actually paid, not an estimate.</li>
                <li>• Mention the unit, e.g. per kilo or per bundle.</li>
                <li>• Keep it to what you observed. No personal details about vendors.</li>
              </ul>
            </div>
          </div>
        </div>

        <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
          Reports are a community signal, not a complaint channel. Confirmed corrections are applied to the
          price record by a reviewer{user ? ` and shown with the record's reliability state` : ""}.
        </p>
      </div>
    </>
  );
}