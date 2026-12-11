import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import PageHeader from "@/components/app/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import DocumentUpload from "@/features/vendor/DocumentUpload";
import type { SelectedVendorDocument } from "@/features/vendor/types";
import type { VendorApplicationInput } from "@/services/vendorApplications";
import { useDemoStore } from "./demoStore";

interface ApplicationFields {
  businessName: string;
  applicantName: string;
  contactNumber: string;
  marketName: string;
  city: string;
  stallNumber: string;
  businessDescription: string;
}

const initialFields: ApplicationFields = {
  businessName: "",
  applicantName: "",
  contactNumber: "",
  marketName: "",
  city: "",
  stallNumber: "",
  businessDescription: "",
};

export default function DemoVendorApplyPage() {
  const { selectedDemoUser, data, submitApplication, resubmitApplication } = useDemoStore();
  const [fields, setFields] = useState(initialFields);
  const [document, setDocument] = useState<SelectedVendorDocument | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submittedAsResubmission, setSubmittedAsResubmission] = useState(false);

  const previousApplication = data.applications
    .filter((item) => item.applicantUserId === selectedDemoUser?.id)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))[0];

  const canApply =
    selectedDemoUser?.role === "customer" &&
    selectedDemoUser.status === "active";

  const hasActiveApplication =
    previousApplication?.status === "pending" ||
    previousApplication?.status === "verified";

  function updateField(field: keyof ApplicationFields, value: string) {
    setFields((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  }

  function validate() {
    const next: Record<string, string> = {};

    if (!fields.businessName.trim()) next.businessName = "Enter your business or stall name.";
    if (!fields.applicantName.trim()) next.applicantName = "Enter the applicant's full name.";
    if (!fields.contactNumber.trim()) {
      next.contactNumber = "Enter a contact number.";
    } else if (!/^(09\d{9}|\+639\d{9})$/.test(fields.contactNumber.replace(/[\s-]/g, ""))) {
      next.contactNumber = "Use a valid Philippine mobile number.";
    }
    if (!fields.marketName.trim()) next.marketName = "Enter the market name.";
    if (!fields.city.trim()) next.city = "Enter the city or municipality.";
    if (!document) next.document = "Select one supporting business document.";

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canApply || hasActiveApplication || !validate() || !document) return;

    const input: VendorApplicationInput = {
      ...fields,
      documentKind: document.kind,
      documentName: document.file.name,
      documentSizeBytes: document.file.size,
    };

    const isResubmission =
      previousApplication?.status === "rejected" ||
      previousApplication?.status === "resubmission_required";

    if (isResubmission) {
      resubmitApplication(input);
    } else {
      submitApplication(input);
    }

    setSubmittedAsResubmission(isResubmission);
    setSubmitted(true);
    setFields(initialFields);
    setDocument(null);
    setErrors({});
  }

  if (!selectedDemoUser) {
    return <main className="mx-auto max-w-4xl px-4 py-10">Choose a demo identity to continue.</main>;
  }

  return (
    <>
      <PageHeader
        eyebrow="Demo mode · Vendor application"
        title="Apply to become a vendor"
        description="Submit a sample application using fictional demo data. Nothing is sent to a backend."
      />

      <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="text-sm font-semibold">Demo-only application</p>
            <p className="mt-1 text-xs leading-relaxed">
              This preview stores application details and document metadata in this browser.
              The selected file itself is not uploaded or stored.
            </p>
          </div>
        </div>

        {!canApply && (
          <div role="alert" className="mb-6 rounded-xl border border-border bg-card p-5">
            <p className="font-semibold text-foreground">
              {selectedDemoUser.status === "suspended"
                ? "This sample account is suspended."
                : "Choose an active customer identity to apply."}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Vendor and administrator demo identities cannot submit a customer application.
            </p>
            <Link to="/demo" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
              Change demo identity
            </Link>
          </div>
        )}

        {hasActiveApplication && (
          <div className="mb-6 rounded-xl border border-border bg-card p-5">
            <p className="font-semibold text-foreground">
              {previousApplication?.status === "verified"
                ? "Your demo application is verified."
                : "You already have an application awaiting review."}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Check its current status before submitting another application.
            </p>
            <Link to="/demo/application-status" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
              View application status →
            </Link>
          </div>
        )}

        {submitted && (
          <div role="status" className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-950">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">
                {submittedAsResubmission
                  ? "Demo application resubmitted"
                  : "Demo application submitted"}
              </p>
              <p className="mt-1 text-sm">
                {submittedAsResubmission
                  ? "Your existing sample application has been updated and returned to pending review."
                  : "Your sample application is now pending review in this browser."}
              </p>
              <Link to="/demo/application-status" className="mt-2 inline-block text-sm font-semibold underline">
                Track application status
              </Link>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
            <h2 className="mb-5 font-heading text-lg font-bold">Applicant and business details</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {([
                ["businessName", "Business or stall name *", 120],
                ["applicantName", "Applicant's full name *", 120],
                ["contactNumber", "Contact number *", 16],
                ["marketName", "Market name *", 120],
                ["city", "City or municipality *", 100],
                ["stallNumber", "Stall number (optional)", 40],
              ] as const).map(([field, label, maxLength]) => (
                <div key={field} className="space-y-2">
                  <Label htmlFor={field}>{label}</Label>
                  <Input
                    id={field}
                    type={field === "contactNumber" ? "tel" : "text"}
                    placeholder={field === "contactNumber" ? "09XXXXXXXXX" : undefined}
                    value={fields[field]}
                    maxLength={maxLength}
                    onChange={(event) => updateField(field, event.target.value)}
                    aria-invalid={Boolean(errors[field])}
                    disabled={!canApply || hasActiveApplication}
                  />
                  {errors[field] && <p className="text-xs text-destructive">{errors[field]}</p>}
                </div>
              ))}

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="businessDescription">Business description (optional)</Label>
                <Textarea
                  id="businessDescription"
                  rows={4}
                  maxLength={1000}
                  value={fields.businessDescription}
                  onChange={(event) => updateField("businessDescription", event.target.value)}
                  disabled={!canApply || hasActiveApplication}
                  placeholder="Describe the products you sell and your market business."
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
            <h2 className="mb-2 font-heading text-lg font-bold">Supporting document</h2>
            <p className="mb-5 text-sm text-muted-foreground">
              Select one document to include in this sample application.
            </p>
            <DocumentUpload
              value={document}
              onChange={setDocument}
              disabled={!canApply || hasActiveApplication}
            />
            {errors.document && <p className="mt-3 text-xs text-destructive">{errors.document}</p>}
          </section>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Link to="/demo" className="text-sm font-semibold text-muted-foreground hover:text-primary">
              ← Back to demo workspace
            </Link>
            <Button
              type="submit"
              disabled={!canApply || hasActiveApplication}
              className="rounded-full px-6"
            >
              {previousApplication?.status === "rejected" || previousApplication?.status === "resubmission_required" ? "Resubmit demo application" : "Submit demo application"}
            </Button>
          </div>
        </form>
      </main>
    </>
  );
}


