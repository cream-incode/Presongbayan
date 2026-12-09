import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  FileText,
  ShieldAlert,
} from "lucide-react";
import PageHeader from "@/components/app/PageHeader";
import {
  VENDOR_DOCUMENT_LABELS,
  type VendorDocumentKind,
} from "@/features/vendor/types";
import { useDemoStore } from "./demoStore";

const statusLabels = {
  not_applied: "Not applied",
  pending: "Pending review",
  verified: "Verified",
  rejected: "Rejected",
  resubmission_required: "Resubmission required",
} as const;

const documentKinds = Object.keys(
  VENDOR_DOCUMENT_LABELS,
) as VendorDocumentKind[];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatSize(sizeBytes: number) {
  return `${(sizeBytes / 1024 / 1024).toFixed(2)} MB`;
}

export default function DemoSupportingDocumentsPage() {
  const { data, selectedDemoUser } = useDemoStore();

  const applications = data.applications
    .filter((item) => item.applicantUserId === selectedDemoUser?.id)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

  const submittedKinds = new Set(
    applications.map((application) => application.document.kind),
  );

  const isVendor = selectedDemoUser?.role === "vendor";

  return (
    <>
      <PageHeader
        eyebrow="Demo mode · Vendor workspace"
        title="Supporting documents"
        description="Review the document information attached to your sample vendor applications."
      />

      <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            <strong>Demo records only.</strong> This page displays document
            metadata saved in this browser. Actual files are not uploaded,
            stored, previewed, or available for download.
          </p>
        </div>

        {!selectedDemoUser ? (
          <section className="rounded-2xl border border-border bg-card p-6">
            Choose a demo identity first.
          </section>
        ) : !isVendor ? (
          <section className="rounded-2xl border border-border bg-card p-7">
            <h2 className="font-heading text-lg font-bold">
              Vendor access preview
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Supporting Documents is available when the selected preview
              identity has the vendor role.
            </p>
            <Link
              to="/demo"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Return to demo workspace
            </Link>
          </section>
        ) : (
          <div className="space-y-7">
            <section className="rounded-2xl border border-border bg-card p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                    Document checklist
                  </p>
                  <h2 className="mt-2 font-heading text-xl font-bold">
                    Vendor requirements
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Based on the document types recorded in your demo applications.
                  </p>
                </div>
                <span className="rounded-full bg-secondary px-3 py-1.5 text-xs font-bold text-foreground">
                  {submittedKinds.size} of {documentKinds.length} types on file
                </span>
              </div>

              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {documentKinds.map((kind) => {
                  const isSubmitted = submittedKinds.has(kind);

                  return (
                    <li
                      key={kind}
                      className="flex items-center gap-3 rounded-xl border border-border bg-background p-4"
                    >
                      {isSubmitted ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
                      ) : (
                        <Clock3 className="h-5 w-5 shrink-0 text-muted-foreground" />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">
                          {VENDOR_DOCUMENT_LABELS[kind]}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {isSubmitted
                            ? "Metadata recorded"
                            : "No document metadata on file"}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section>
              <div className="mb-4">
                <h2 className="font-heading text-xl font-bold">
                  Submitted document records
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {applications.length} application
                  {applications.length === 1 ? "" : "s"} associated with{" "}
                  {selectedDemoUser.name}.
                </p>
              </div>

              {applications.length === 0 ? (
                <div className="rounded-2xl border border-border bg-card p-8 text-center">
                  <FileText className="mx-auto h-9 w-9 text-muted-foreground" />
                  <h3 className="mt-4 font-heading text-lg font-bold">
                    No document records yet
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Document metadata will appear here after a vendor
                    application is submitted in this demo.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {applications.map((application) => (
                    <article
                      key={application.id}
                      className="rounded-2xl border border-border bg-card p-5 sm:p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                            {application.businessName}
                          </p>
                          <h3 className="mt-1 font-semibold">
                            {application.marketName} · {application.city}
                          </h3>
                        </div>
                        <span className="rounded-full bg-secondary px-3 py-1.5 text-xs font-bold">
                          {statusLabels[application.status]}
                        </span>
                      </div>

                      <div className="mt-5 rounded-xl border border-border bg-background p-4">
                        <div className="flex items-start gap-3">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
                            <FileText className="h-5 w-5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="break-all text-sm font-semibold">
                              {application.document.name}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {VENDOR_DOCUMENT_LABELS[application.document.kind]}
                              {" · "}
                              {formatSize(application.document.sizeBytes)}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              Selected {formatDate(application.document.selectedAt)}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <p className="break-all text-xs text-muted-foreground">
                          Reference: {application.id}
                        </p>
                        <Link
                          to="/demo/application-status"
                          className="text-sm font-semibold text-primary hover:underline"
                        >
                          View application status →
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <div className="flex flex-wrap gap-4 border-t border-border pt-5">
              <Link
                to="/demo"
                className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary"
              >
                <ArrowLeft className="h-4 w-4" />
                Demo workspace
              </Link>
              <Link
                to="/demo/application-status"
                className="text-sm font-semibold text-primary hover:underline"
              >
                Application status →
              </Link>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
