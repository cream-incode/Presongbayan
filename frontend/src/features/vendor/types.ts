export type VendorDocumentKind =
  | "business_permit"
  | "barangay_clearance"
  | "market_certification"
  | "stall_agreement";

export const VENDOR_DOCUMENT_LABELS: Record<VendorDocumentKind, string> = {
  business_permit: "Business permit",
  barangay_clearance: "Barangay business clearance",
  market_certification: "Market administrator certification",
  stall_agreement: "Stall rental agreement",
};

export type VendorApplicationStatus =
  | "not_applied"
  | "pending"
  | "verified"
  | "rejected"
  | "resubmission_required";

export interface SelectedVendorDocument {
  file: File;
  kind: VendorDocumentKind;
}

export interface VendorApplication {
  id: string;
  status: VendorApplicationStatus;
  businessName: string;
  applicantName: string;
  contactNumber: string;
  marketName: string;
  city: string;
  stallNumber?: string;
  businessDescription?: string;
  rejectionReason?: string;
  submittedAt?: string;
  reviewedAt?: string;
}
