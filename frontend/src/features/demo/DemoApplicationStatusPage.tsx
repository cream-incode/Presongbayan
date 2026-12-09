import { Link } from "react-router-dom";
import { CheckCircle2, Clock3, FileText, XCircle } from "lucide-react";
import PageHeader from "@/components/app/PageHeader";
import { VENDOR_DOCUMENT_LABELS } from "@/features/vendor/types";
import { useDemoStore } from "./demoStore";

const statusLabels = {
  not_applied: "Not applied",
  pending: "Pending review",
  verified: "Verified",
  rejected: "Rejected",
  resubmission_required: "Resubmission required",
} as const;

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function DemoApplicationStatusPage() {
  const { data, selectedDemoUser } = useDemoStore();

  const applications = data.applications
    .filter((item) => item.applicantUserId === selectedDemoUser?.id)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

  const application = applications[0];

  return (
    <>
      <PageHeader
        eyebrow="Demo mode · Applicant view"
        title="Application status"
        description="Track the latest sample vendor application for the selected demo identity."
      />

      <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
          Demo status only. These records are stored locally in this browser and do not represent a real administrator decision.
        </div>

        {!selectedDemoUser ? (
          <div className="rounded-2xl border border-border bg-card p-6">
            Choose a demo identity first.
          </div>
        ) : !application ? (
          <div className="rounded-2xl border border-border bg-card p-7 text-center">
            <FileText className="mx-auto h-9 w-9 text-muted-foreground" />
            <h2 className="mt-4 font-heading text-xl font-bold">No application yet</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {selectedDemoUser.name} has not submitted a vendor application in this demo.
            </p>
            {selectedDemoUser.role === "customer" && selectedDemoUser.status === "active" && (
              <Link to="/demo/vendor-application" className="mt-5 inline-block text-sm font-semibold text-primary hover:underline">
                Start a demo application →
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            <section className="rounded-2xl border border-border bg-card p-6 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                    Latest application
                  </p>
                  <h2 className="mt-2 font-heading text-2xl font-bold">{application.businessName}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {application.marketName} · {application.city}
                  </p>
                </div>
                <span className="rounded-full bg-secondary px-3 py-1.5 text-xs font-bold text-foreground">
                  {statusLabels[application.status]}
                </span>
              </div>

              <dl className="mt-6 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-muted-foreground">Applicant</dt>
                  <dd className="mt-1 text-sm font-semibold">{application.applicantName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Contact number</dt>
                  <dd className="mt-1 text-sm font-semibold">{application.contactNumber}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Submitted</dt>
                  <dd className="mt-1 text-sm font-semibold">{formatDate(application.submittedAt)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Application reference</dt>
                  <dd className="mt-1 break-all text-sm font-semibold">{application.id}</dd>
                </div>
              </dl>

              <div className="mt-5 rounded-xl border border-border bg-background p-4">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" />
                  <p className="text-sm font-semibold">{application.document.name}</p>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {VENDOR_DOCUMENT_LABELS[application.document.kind]} · {(application.document.sizeBytes / 1024 / 1024).toFixed(2)} MB
                </p>
                <p className="mt-2 text-xs text-amber-800">
                  Metadata only. The actual file was not uploaded or saved.
                </p>
              </div>

              {application.rejectionReason && (
                <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4">
                  <p className="text-sm font-semibold text-amber-950">
                    Administrator feedback (demo)
                  </p>
                  <p className="mt-1 text-sm text-amber-900">{application.rejectionReason}</p>
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-border bg-card p-6">
              <h2 className="font-heading text-lg font-bold">Application timeline</h2>
              <ol className="mt-5 space-y-5">
                {data.activity
                  .filter((event) => event.target === application.id)
                  .sort((a, b) => a.occurredAt.localeCompare(b.occurredAt))
                  .map((event) => {
                    const isRejected = event.action.includes("rejected");
                    const isVerified = event.action.includes("verified");

                    let label = event.action;
                    if (event.action === "Submitted vendor application") {
                      label = "Application submitted";
                    } else if (event.action === "Resubmitted vendor application") {
                      label = "Application resubmitted";
                    } else if (event.action.startsWith("Marked application ")) {
                      label = `Administrator decision: ${event.action.replace("Marked application ", "")}`;
                    }

                    return (
                      <li key={event.id} className="flex gap-3">
                        {isRejected ? (
                          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
                        ) : isVerified || event.action.includes("submitted") ? (
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                        ) : (
                          <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
                        )}
                        <div>
                          <p className="text-sm font-semibold">{label}</p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {formatDate(event.occurredAt)}
                          </p>
                          {event.details && event.action.startsWith("Marked application ") && (
                            <p className="mt-1 text-xs text-muted-foreground">
                              {event.details}
                            </p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                {application.status === "pending" && (
                  <li className="flex gap-3">
                    <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-semibold">Awaiting administrator review</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        No new review decision has been recorded yet.
                      </p>
                    </div>
                  </li>
                )}
              </ol>
            </section>

            {application.status === "rejected" || application.status === "resubmission_required" ? (
              selectedDemoUser.role === "customer" && selectedDemoUser.status === "active" ? (
                <Link to="/demo/vendor-application" className="inline-block text-sm font-semibold text-primary hover:underline">
                  Submit a new demo application →
                </Link>
              ) : null
            ) : null}

            {applications.length > 1 && (
              <p className="text-xs text-muted-foreground">
                This identity has {applications.length} demo applications. This page shows the latest one.
              </p>
            )}
          </div>
        )}

        <div className="mt-8">
          <Link to="/demo" className="text-sm font-semibold text-muted-foreground hover:text-primary">
            ← Back to demo workspace
          </Link>
        </div>
      </main>
    </>
  );
}

