import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  FileText,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useDemoStore, type DemoApplication } from "@/features/demo/demoStore";

type ReviewDecision = "verified" | "rejected" | "resubmission_required";

const statusLabels: Record<string, string> = {
  pending: "Pending review",
  verified: "Verified",
  rejected: "Rejected",
  resubmission_required: "Resubmission required",
  not_applied: "Not applied",
};

function formatDate(value?: string) {
  if (!value) return "Not recorded";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not recorded"
    : date.toLocaleString();
}

function statusStyle(status: string) {
  if (status === "verified") return "bg-emerald-50 text-emerald-800";
  if (status === "rejected") return "bg-red-50 text-red-800";
  if (status === "resubmission_required") return "bg-amber-50 text-amber-900";
  return "bg-sky-50 text-sky-800";
}

export default function DemoVendorVerificationPage() {
  const {
    data,
    selectedDemoUser,
    reviewApplication,
  } = useDemoStore();

  const [activeApplicationId, setActiveApplicationId] = useState<string | null>(
    data.applications[0]?.id ?? null,
  );
  const [decisionDraft, setDecisionDraft] = useState<{
    applicationId: string;
    decision: ReviewDecision;
  } | null>(null);
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState("");

  const applications = data.applications;
  const activeApplication =
    applications.find((item) => item.id === activeApplicationId) ??
    applications[0];

  const pendingCount = applications.filter(
    (item) => item.status === "pending",
  ).length;

  const reviewable = (application: DemoApplication) =>
    application.status === "pending" ||
    application.status === "resubmission_required";

  const beginDecision = (
    application: DemoApplication,
    decision: ReviewDecision,
  ) => {
    if (decision === "verified") {
      if (
        window.confirm(
          `Verify ${application.businessName}? This will change the sample applicant role to vendor.`,
        )
      ) {
        reviewApplication(application.id, "verified");
        setDecisionDraft(null);
        setReason("");
        setFormError("");
      }
      return;
    }

    setDecisionDraft({ applicationId: application.id, decision });
    setReason("");
    setFormError("");
  };

  const submitDecision = () => {
    if (!decisionDraft) return;

    if (!reason.trim()) {
      setFormError("Please provide a reason before continuing.");
      return;
    }

    reviewApplication(
      decisionDraft.applicationId,
      decisionDraft.decision,
      reason.trim(),
    );

    setDecisionDraft(null);
    setReason("");
    setFormError("");
  };

  const isAuthorizedDemoAdmin =
    selectedDemoUser?.role === "admin" &&
    selectedDemoUser.status === "active";

  return (
    <main className="min-h-screen bg-background">
      <div className="border-b border-amber-300/70 bg-amber-50">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-amber-900">
            Demo mode · Local sample records
          </p>
          <p className="mt-1 text-sm text-amber-900/80">
            This review workspace does not approve real vendors or change production accounts.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/demo"
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to demo workspace
        </Link>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
              Admin preview
            </p>
            <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-foreground">
              Vendor verification
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Review sample vendor applications and record a local demo decision.
              This is separate from market price review.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card px-4 py-3">
            <p className="text-xs text-muted-foreground">Awaiting review</p>
            <p className="mt-1 font-heading text-2xl font-bold tabular-nums text-foreground">
              {pendingCount}
            </p>
          </div>
        </div>

        {!isAuthorizedDemoAdmin ? (
          <section className="mt-8 rounded-2xl border border-amber-300 bg-amber-50 p-6">
            <ShieldCheck className="h-6 w-6 text-amber-800" />
            <h2 className="mt-3 font-semibold text-amber-950">
              Switch to the Demo Administrator identity
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-amber-900/80">
              Review controls are available only when the active preview identity
              is an active demo administrator. Return to the demo workspace and
              change the Preview identity selector.
            </p>
            <Link
              to="/demo"
              className="mt-4 inline-flex rounded-full bg-amber-900 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-950"
            >
              Open demo workspace
            </Link>
          </section>
        ) : applications.length === 0 ? (
          <section className="mt-8 rounded-2xl border border-border bg-card p-8 text-center">
            <FileText className="mx-auto h-8 w-8 text-muted-foreground" />
            <h2 className="mt-3 font-semibold text-foreground">
              No demo applications yet
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Submit a sample vendor application as a customer to see it here.
            </p>
            <Link
              to="/demo/vendor-application"
              className="mt-5 inline-flex rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              Open vendor application
            </Link>
          </section>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)]">
            <section>
              <h2 className="text-sm font-bold text-foreground">
                Application records ({applications.length})
              </h2>
              <div className="mt-3 space-y-3">
                {applications.map((application) => (
                  <button
                    key={application.id}
                    type="button"
                    onClick={() => {
                      setActiveApplicationId(application.id);
                      setDecisionDraft(null);
                      setReason("");
                      setFormError("");
                    }}
                    className={`w-full rounded-2xl border p-4 text-left transition ${
                      activeApplication?.id === application.id
                        ? "border-primary bg-primary/5"
                        : "border-border bg-card hover:border-primary/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-semibold text-foreground">
                        {application.businessName}
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${statusStyle(application.status)}`}
                      >
                        {statusLabels[application.status] ?? application.status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {application.applicantName}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {application.marketName} · {application.city}
                    </p>
                    <p className="mt-3 text-xs text-muted-foreground">
                      Submitted {formatDate(application.submittedAt)}
                    </p>
                  </button>
                ))}
              </div>
            </section>

            {activeApplication && (
              <section className="min-w-0 rounded-2xl border border-border bg-card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                      Application details
                    </p>
                    <h2 className="mt-2 font-heading text-2xl font-bold text-foreground">
                      {activeApplication.businessName}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {activeApplication.marketName} · {activeApplication.city}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-bold ${statusStyle(activeApplication.status)}`}
                  >
                    {statusLabels[activeApplication.status] ?? activeApplication.status}
                  </span>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-muted-foreground">Applicant</p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {activeApplication.applicantName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Contact number</p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {activeApplication.contactNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Stall number</p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {activeApplication.stallNumber || "Not provided"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Submitted</p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {formatDate(activeApplication.submittedAt)}
                    </p>
                  </div>
                </div>

                {activeApplication.businessDescription && (
                  <div className="mt-4">
                    <p className="text-xs text-muted-foreground">Business description</p>
                    <p className="mt-1 text-sm leading-relaxed text-foreground">
                      {activeApplication.businessDescription}
                    </p>
                  </div>
                )}

                <div className="mt-6 rounded-xl border border-border bg-background p-4">
                  <div className="flex items-start gap-3">
                    <FileText className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">
                        {activeApplication.document.name}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {activeApplication.document.kind.replaceAll("_", " ")} ·{" "}
                        {(activeApplication.document.sizeBytes / (1024 * 1024)).toFixed(2)} MB
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-amber-800">
                        Metadata only. The selected file was not uploaded or saved.
                        Document preview is unavailable in this demo.
                      </p>
                    </div>
                  </div>
                </div>

                {activeApplication.rejectionReason && (
                  <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-amber-900">
                      Previous review note
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-amber-950">
                      {activeApplication.rejectionReason}
                    </p>
                  </div>
                )}

                {reviewable(activeApplication) ? (
                  <div className="mt-6 border-t border-border pt-5">
                    <h3 className="text-sm font-bold text-foreground">Review decision</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Choose an action for this sample application.
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => beginDecision(activeApplication, "verified")}
                        className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Verify
                      </button>
                      <button
                        type="button"
                        onClick={() => beginDecision(activeApplication, "rejected")}
                        className="inline-flex items-center gap-2 rounded-full border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50"
                      >
                        <XCircle className="h-4 w-4" />
                        Reject
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          beginDecision(activeApplication, "resubmission_required")
                        }
                        className="inline-flex items-center gap-2 rounded-full border border-amber-300 px-4 py-2.5 text-sm font-semibold text-amber-900 hover:bg-amber-50"
                      >
                        <Clock3 className="h-4 w-4" />
                        Request resubmission
                      </button>
                    </div>

                    {decisionDraft?.applicationId === activeApplication.id && (
                      <div className="mt-5 rounded-xl border border-border bg-background p-4">
                        <label
                          htmlFor="review-reason"
                          className="text-sm font-semibold text-foreground"
                        >
                          {decisionDraft.decision === "rejected"
                            ? "Reason for rejection"
                            : "What needs to be corrected?"}
                        </label>
                        <textarea
                          id="review-reason"
                          value={reason}
                          onChange={(event) => {
                            setReason(event.target.value);
                            setFormError("");
                          }}
                          rows={4}
                          maxLength={500}
                          placeholder="Write a clear explanation for the applicant..."
                          className="mt-2 w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
                        />
                        <div className="mt-1 flex items-center justify-between gap-3">
                          {formError ? (
                            <p className="text-xs text-destructive">{formError}</p>
                          ) : (
                            <p className="text-xs text-muted-foreground">
                              A reason is required.
                            </p>
                          )}
                          <span className="text-xs text-muted-foreground">
                            {reason.length}/500
                          </span>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={submitDecision}
                            className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
                          >
                            Confirm decision
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDecisionDraft(null);
                              setReason("");
                              setFormError("");
                            }}
                            className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-muted-foreground hover:bg-muted"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mt-6 rounded-xl border border-border bg-background p-4">
                    <p className="text-sm font-semibold text-foreground">
                      Review recorded
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Decision recorded {formatDate(activeApplication.reviewedAt)}.
                      This sample application is not currently awaiting review.
                    </p>
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
