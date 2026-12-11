import type { VendorDocumentKind } from "@/features/vendor/types";

/**
 * Vendor feature integration boundary.
 * No mock records, fake uploads, or simulated successful mutations.
 */

export class FeatureIntegrationUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FeatureIntegrationUnavailableError";
  }
}

export interface VendorApplicationInput {
  businessName: string;
  applicantName: string;
  contactNumber: string;
  marketName: string;
  city: string;
  stallNumber?: string;
  businessDescription?: string;
  documentKind: VendorDocumentKind;
  documentName: string;
  documentSizeBytes: number;
}

function unavailable(operation: string): never {
  throw new FeatureIntegrationUnavailableError(
    `${operation} is not connected yet. Please try again after the PresyongBayan backend integration is available.`,
  );
}

export async function fetchMyVendorApplication(): Promise<never> {
  return unavailable("Loading your vendor application");
}

export async function submitVendorApplication(
  input: VendorApplicationInput,
): Promise<never> {
  void input;
  return unavailable("Submitting a vendor application");
}

export async function uploadVendorDocument(): Promise<never> {
  return unavailable("Secure vendor document upload");
}
