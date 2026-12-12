// base url, falls back to /api if no env var (vite only)
const API_BASE = import.meta.env.VITE_API_URL ?? "/api";

// defined here now since ./vendorApplications doesn't exist anymore
export class FeatureIntegrationUnavailableError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "FeatureIntegrationUnavailableError";
	}
}

export type UserRole = "customer" | "vendor" | "admin";
export type UserStatus = "active" | "suspended";

export interface AdminUser {
	id: number; // numbers now, your db uses INT ids
	role: UserRole;
	name: string;
	email: string;
	status: UserStatus;
	approvalStatus: "pending" | "approved" | "rejected" | null; // only vendors have this
	createdAt: string;
}

// shared request helper so every admin call handles errors the same way
async function request<T>(path: string, init?: RequestInit): Promise<T> {
	const token = localStorage.getItem("token"); // TODO: change "token" to whatever key your login saves

	let res: Response;
	try {
		res = await fetch(`${API_BASE}${path}`, {
			headers: {
				"Content-Type": "application/json",
				// backend reads the jwt from this header
				...(token ? { Authorization: `Bearer ${token}` } : {}),
			},
			...init,
		});
	} catch {
		// network failure or server asleep on render
		throw new FeatureIntegrationUnavailableError(
			"Could not reach the user service. Please try again.",
		);
	}

	if (res.status === 401 || res.status === 403) {
		throw new Error("You are not authorized to manage users.");
	}
	if (!res.ok) {
		throw new Error(`Request failed (${res.status}).`);
	}
	return res.json() as Promise<T>;
}

export function fetchAdminUsers() {
	return request<AdminUser[]>("/admin/users");
}

// role goes in the url because ids repeat across the 3 tables
export function updateUserStatus(
	role: UserRole,
	id: number,
	status: UserStatus,
) {
	return request<{ ok: boolean }>(`/admin/users/${role}/${id}/status`, {
		method: "PATCH",
		body: JSON.stringify({ status }),
	});
}

// keep these two until their endpoints exist
export async function fetchVendorApplications(): Promise<never> {
	throw new FeatureIntegrationUnavailableError(
		"Loading vendor applications is not connected yet.",
	);
}

export async function fetchAdminActivityLog(): Promise<never> {
	throw new FeatureIntegrationUnavailableError(
		"Loading the administrator activity log is not connected yet.",
	);
}
