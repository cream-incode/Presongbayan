import { useId, useState } from "react";
import { AlertCircle, FileText, ShieldAlert, UploadCloud, X } from "lucide-react";
import type { SelectedVendorDocument, VendorDocumentKind } from "./types";
import { VENDOR_DOCUMENT_LABELS } from "./types";

interface DocumentUploadProps {
  value: SelectedVendorDocument | null;
  onChange: (value: SelectedVendorDocument | null) => void;
  disabled?: boolean;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const ACCEPTED_EXTENSIONS = [".pdf", ".jpg", ".jpeg", ".png"];

export default function DocumentUpload({
  value,
  onChange,
  disabled = false,
}: DocumentUploadProps) {
  const inputId = useId();
  const [error, setError] = useState("");

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");

    const extension = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
    const validType =
      ACCEPTED_TYPES.includes(file.type) ||
      (!file.type && ACCEPTED_EXTENSIONS.includes(extension));

    if (!validType || !ACCEPTED_EXTENSIONS.includes(extension)) {
      setError("Choose a PDF, JPG, or PNG document.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("The document must be 10 MB or smaller.");
      event.target.value = "";
      return;
    }

    onChange({
      file,
      kind: value?.kind ?? "business_permit",
    });

    event.target.value = "";
  }

  function handleKindChange(kind: VendorDocumentKind) {
    if (!value) return;
    onChange({ ...value, kind });
  }

  function removeFile() {
    setError("");
    onChange(null);
  }

  return (
    <section className="space-y-3">
      <div>
        <label className="text-sm font-semibold text-foreground" htmlFor={inputId}>
          Supporting document
        </label>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Select one business document to include with your application.
          Accepted formats: PDF, JPG, or PNG. Maximum size: 10 MB.
        </p>
      </div>

      {value ? (
        <div className="rounded-xl border border-border bg-white p-4">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[hsl(var(--pale-sage))] text-primary">
              <FileText className="h-5 w-5" />
            </span>

            <div className="min-w-0 flex-1">
              <p className="break-all text-sm font-semibold text-foreground">
                {value.file.name}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {(value.file.size / 1024 / 1024).toFixed(2)} MB · Selected on this device
              </p>
            </div>

            <button
              type="button"
              onClick={removeFile}
              disabled={disabled}
              aria-label="Remove selected document"
              className="rounded-lg p-2 text-muted-foreground transition hover:bg-secondary hover:text-foreground disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4">
            <label
              className="mb-2 block text-xs font-semibold text-muted-foreground"
              htmlFor={`${inputId}-kind`}
            >
              Document type
            </label>
            <select
              id={`${inputId}-kind`}
              value={value.kind}
              disabled={disabled}
              onChange={(event) =>
                handleKindChange(event.target.value as VendorDocumentKind)
              }
              className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
            >
              {Object.entries(VENDOR_DOCUMENT_LABELS).map(([kind, label]) => (
                <option key={kind} value={kind}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <label
            htmlFor={inputId}
            className="mt-3 inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-primary hover:underline"
          >
            <UploadCloud className="h-4 w-4" />
            Replace document
          </label>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className={`flex cursor-pointer flex-col items-center rounded-xl border border-dashed border-border bg-white px-5 py-8 text-center transition hover:border-primary/50 hover:bg-[hsl(var(--pale-sage))]/30 ${
            disabled ? "pointer-events-none opacity-50" : ""
          }`}
        >
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-[hsl(var(--pale-sage))] text-primary">
            <UploadCloud className="h-5 w-5" />
          </span>
          <span className="mt-3 text-sm font-semibold text-foreground">
            Choose a document
          </span>
          <span className="mt-1 text-xs text-muted-foreground">
            PDF, JPG, or PNG · Up to 10 MB
          </span>
        </label>
      )}

      <input
        id={inputId}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
        onChange={handleFileChange}
        disabled={disabled}
        className="sr-only"
      />

      {error && (
        <p role="alert" className="flex items-center gap-2 text-xs font-medium text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </p>
      )}

      <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-900">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
        <p className="text-xs leading-relaxed">
          <strong>Not uploaded yet.</strong> The selected file stays in this browser.
          Secure document upload is not connected, so this selection is not a submitted
          or stored application document.
        </p>
      </div>
    </section>
  );
}
