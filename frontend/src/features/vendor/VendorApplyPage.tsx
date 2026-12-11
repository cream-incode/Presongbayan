import { useState, type FormEvent } from "react";
import { AlertCircle, ClipboardCheck, ShieldCheck } from "lucide-react";
import PageHeader from "@/components/app/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import DocumentUpload from "./DocumentUpload";
import type { SelectedVendorDocument } from "./types";
import { submitVendorApplication } from "@/services/vendorApplications";
import { FeatureIntegrationUnavailableError } from "@/services/vendorApplications";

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

export default function VendorApplyPage() {
  const [fields, setFields] = useState(initialFields);
  const [document, setDocument] = useState<SelectedVendorDocument | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field: keyof ApplicationFields, value: string) {
    setFields((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
    setSubmitError("");
  }

  function validate() {
    const nextErrors: Record<string, string> = {};

    if (!fields.businessName.trim()) {
      nextErrors.businessName = "Enter your business or stall name.";
    }
    if (!fields.applicantName.trim()) {
      nextErrors.applicantName = "Enter the applicant's full name.";
    }
    if (!fields.contactNumber.trim()) {
      nextErrors.contactNumber = "Enter a contact number.";
    } else if (!/^(09\d{9}|\+639\d{9})$/.test(fields.contactNumber.replace(/[\s-]/g, ""))) {
      nextErrors.contactNumber = "Use a valid Philippine mobile number, such as 09XXXXXXXXX.";
    }
    if (!fields.marketName.trim()) {
      nextErrors.marketName = "Enter the market name.";
    }
    if (!fields.city.trim()) {
      nextErrors.city = "Enter the city or municipality.";
    }
    if (!document) {
      nextErrors.document = "Select a supporting business document.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      await submitVendorApplication({
        ...fields,
        documentKind: document!.kind,
        documentName: document!.file.name,
        documentSizeBytes: document!.file.size,
      });
    } catch (error) {
      setSubmitError(
        error instanceof FeatureIntegrationUnavailableError
          ? `${error.message} Your application has not been submitted.`
          : "Something went wrong. Your application has not been submitted.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Vendor application"
        title="Apply to become a vendor"
        description="Tell us about your market business and provide a supporting document for administrator verification."
      />

      <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-border bg-white p-4">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div>
            <p className="text-sm font-semibold text-foreground">
              Vendor access requires administrator approval
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Submitting an application does not automatically change your account role.
              Vendor tools become available only after an administrator verifies your application.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <section className="rounded-2xl border border-border bg-white p-5 sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-[hsl(var(--pale-sage))] text-primary">
                <ClipboardCheck className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-heading text-lg font-bold">Applicant and business details</h2>
                <p className="text-xs text-muted-foreground">Fields marked with * are required.</p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="businessName">Business or stall name *</Label>
                <Input
                  id="businessName"
                  value={fields.businessName}
                  onChange={(event) => updateField("businessName", event.target.value)}
                  maxLength={120}
                  aria-invalid={Boolean(errors.businessName)}
                />
                {errors.businessName && <p className="text-xs text-destructive">{errors.businessName}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="applicantName">Applicant's full name *</Label>
                <Input
                  id="applicantName"
                  value={fields.applicantName}
                  onChange={(event) => updateField("applicantName", event.target.value)}
                  maxLength={120}
                  aria-invalid={Boolean(errors.applicantName)}
                />
                {errors.applicantName && <p className="text-xs text-destructive">{errors.applicantName}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="contactNumber">Contact number *</Label>
                <Input
                  id="contactNumber"
                  type="tel"
                  placeholder="09XXXXXXXXX"
                  value={fields.contactNumber}
                  onChange={(event) => updateField("contactNumber", event.target.value)}
                  maxLength={16}
                  aria-invalid={Boolean(errors.contactNumber)}
                />
                {errors.contactNumber && <p className="text-xs text-destructive">{errors.contactNumber}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="marketName">Market name *</Label>
                <Input
                  id="marketName"
                  value={fields.marketName}
                  onChange={(event) => updateField("marketName", event.target.value)}
                  maxLength={120}
                  aria-invalid={Boolean(errors.marketName)}
                />
                {errors.marketName && <p className="text-xs text-destructive">{errors.marketName}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="city">City or municipality *</Label>
                <Input
                  id="city"
                  value={fields.city}
                  onChange={(event) => updateField("city", event.target.value)}
                  maxLength={100}
                  aria-invalid={Boolean(errors.city)}
                />
                {errors.city && <p className="text-xs text-destructive">{errors.city}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="stallNumber">Stall number <span className="font-normal text-muted-foreground">(optional)</span></Label>
                <Input
                  id="stallNumber"
                  value={fields.stallNumber}
                  onChange={(event) => updateField("stallNumber", event.target.value)}
                  maxLength={40}
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="businessDescription">Business description <span className="font-normal text-muted-foreground">(optional)</span></Label>
                <Textarea
                  id="businessDescription"
                  value={fields.businessDescription}
                  onChange={(event) => updateField("businessDescription", event.target.value)}
                  maxLength={1000}
                  rows={4}
                  placeholder="Briefly describe the products you sell and your market business."
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-white p-5 sm:p-7">
            <h2 className="mb-2 font-heading text-lg font-bold">Supporting document</h2>
            <p className="mb-5 text-sm text-muted-foreground">
              Choose a document that helps verify your market business.
            </p>
            <DocumentUpload value={document} onChange={setDocument} />
            {errors.document && (
              <p className="mt-3 text-xs font-medium text-destructive">{errors.document}</p>
            )}
          </section>

          {submitError && (
            <div role="alert" className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <p className="text-sm leading-relaxed">{submitError}</p>
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
              Your information and selected document will not be sent until secure backend
              submission and document upload are connected.
            </p>
            <Button type="submit" disabled={isSubmitting} className="rounded-full px-6">
              {isSubmitting ? "Checking..." : "Submit application"}
            </Button>
          </div>
        </form>
      </main>
    </>
  );
}
