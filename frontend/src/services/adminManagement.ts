import { FeatureIntegrationUnavailableError } from "./vendorApplications";

function unavailable(operation: string): never {
  throw new FeatureIntegrationUnavailableError(
    `${operation} is not connected yet. Administrator data cannot be loaded until the backend integration is available.`,
  );
}

export async function fetchVendorApplications(): Promise<never> {
  return unavailable("Loading vendor applications");
}

export async function fetchAdminUsers(): Promise<never> {
  return unavailable("Loading user accounts");
}

export async function fetchAdminActivityLog(): Promise<never> {
  return unavailable("Loading the administrator activity log");
}
