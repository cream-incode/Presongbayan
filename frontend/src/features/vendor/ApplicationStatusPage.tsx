import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Clock3, FileCheck2, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import PageHeader from "@/components/app/PageHeader";
import { Button } from "@/components/ui/button";
import {
  fetchMyVendorApplication,
  FeatureIntegrationUnavailableError,
} from "@/services/vendorApplications";

export default function ApplicationStatusPage() {
  const applicationQuery = useQuery({
    queryKey: ["vendor", "my-application"],
    queryFn: fetchMyVendorApplication,
    retry: false,
  });

  return (
    <>
      <PageHeader
        eyebrow="Vendor workspace"
        title="Application status"
        description="Check the progress of your request to become a verified PresyongBayan vendor."
      />

      <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="rounded-2xl border border-border bg-white p-6 sm:p-8">
          {applicationQuery.isPending ? (
            <div className="space-y-4" aria-busy="true">
              <div className="h-6 w-56 animate-pulse rounded bg-secondary" />
              <div className="h-4 w-full max-w-lg animate-pulse rounded bg-secondary" />
              <div className="h-24 animate-pulse rounded-xl bg-secondary/70" />
            </div>
          ) : applicationQuery.isError ? (
            <div className="text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-amber-50 text-amber-800">
                <AlertCircle className="h-6 w-6" />
              </span>
              <h2 className="mt-5 font-heading text-xl font-bold">
                Application status is not connected yet
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                {applicationQuery.error instanceof FeatureIntegrationUnavailableError
                  ? applicationQuery.error.message
                  : "We couldn't retrieve your application status. Please try again later."}
              </p>
              <p className="mx-auto mt-3 max-w-lg text-xs leading-relaxed text-muted-foreground">
                No application status or review history is being shown because the
                authenticated vendor application service is not available yet.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-full"
                  onClick={() => void applicationQuery.refetch()}
                >
                  Try again
                </Button>
                <Button asChild className="rounded-full">
                  <Link to="/vendor/apply">View application form</Link>
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[hsl(var(--pale-sage))] text-primary">
                <ShieldCheck className="h-6 w-6" />
              </span>
              <h2 className="mt-5 font-heading text-xl font-bold">
                Application information unavailable
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                No verified application response is available to display.
              </p>
            </div>
          )}
        </section>

        <section className="mt-6 rounded-2xl border border-border bg-white p-5 sm:p-6">
          <h2 className="font-heading text-base font-bold">How vendor verification works</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            These are the review stages, not a representation of your current application status.
          </p>

          <ol className="mt-5 space-y-5">
            <li className="flex gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[hsl(var(--pale-sage))] text-primary">
                <FileCheck2 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold">Application submitted</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  The applicant provides business details and supporting documents.
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-secondary text-muted-foreground">
                <Clock3 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold">Administrator review</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  An administrator checks the application and its supporting documents.
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-secondary text-muted-foreground">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold">Verification decision</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  The application may be approved, rejected, or returned for corrections.
                  Vendor privileges require administrator approval.
                </p>
              </div>
            </li>
          </ol>
        </section>
      </main>
    </>
  );
}
