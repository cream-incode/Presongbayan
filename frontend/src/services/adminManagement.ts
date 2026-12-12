import { FeatureIntegrationUnavailableError } from "./vendorApplications";

/**
 * Frontend-facing administrator data contracts.
 * These describe records the authorized backend service may return.
 */
export type AdminRole = "admin" | "vendor" | "customer" | "consumer" | "user" | string;
export type AdminAccountStatus = "active" | "inactive" | "suspended" | "pending" | string;

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: AdminRole;
  status: AdminAccountStatus;
  createdAt?: string | null;
  lastActiveAt?: string | null;
}

export interface AdminActivityRecord {
  id: string;
  actorName: string;
  actorEmail?: string | null;
  action: string;
  targetName?: string | null;
  targetId?: string | null;
  description?: string | null;
  createdAt: string;
}

function unavailable(operation: string): never {
  throw new FeatureIntegrationUnavailableError(
    `${operation} is not connected yet. Administrator data cannot be loaded until the backend integration is available.`,
  );
}

/**
 * User records remain server-owned.
 * Do not replace this boundary with fabricated or browser-local accounts.
 */
export async function fetchAdminUsers(): Promise<AdminUser[]> {
  return unavailable("Loading user accounts");
}

/**
 * Audit events must come from the server.
 * The frontend must never fabricate activity records.
 */
export async function fetchAdminActivityLog(): Promise<AdminActivityRecord[]> {
  return unavailable("Loading the administrator activity log");
}

/**
 * Vendor application records remain server-owned.
 */
export async function fetchVendorApplications(): Promise<never> {
  return unavailable("Loading vendor applications");
}
