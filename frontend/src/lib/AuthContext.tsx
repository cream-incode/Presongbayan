import {
	createContext,
	useContext,
	useEffect,
	useState,
	type ReactNode,
} from "react";
import { api, clearToken, getToken, setToken } from "@/lib/api";

// same three roles as the backend so typescript catches typos
export type Role = "admin" | "vendor" | "customer";

// shape matches what login() and me() return in auth.controller.ts
export interface User {
	id: number;
	fullName: string;
	email: string;
	role: Role;
	approvalStatus?: string; // only vendors have this
}

interface AuthValue {
	user: User | null;
	loading: boolean;
	isAuthenticated: boolean; // the header uses this to switch between the sign-in buttons and the user menu
	isLoadingAuth: boolean; // same as loading, the header just calls it by this name
	navigateToLogin: () => void; // what the desktop Sign in button runs
	login: (email: string, password: string) => Promise<User>;
	logout: () => void | Promise<void>;
	refresh: () => Promise<void>; // the one the error is about. it re-fetches the user after a profile save.
}

// the context itself. null default because it only works inside the provider.
const AuthContext = createContext<AuthValue | null>(null);


export function AuthProvider({ children }: { children: ReactNode }) {
	const [user, setUser] = useState<User | null>(null);
	const [loading, setLoading] = useState(true);

	// runs once when the app opens. if there's a saved token we ask /auth/me who it belongs to, so a page refresh doesn't log you out.
	useEffect(() => {
		if (!getToken()) {
			setLoading(false); // nothing saved, so no need to ask the server
			return;
		}
		api<{ user: User }>("/auth/me")
			.then((data) => setUser(data.user))
			.catch(() => clearToken()) // token expired or invalid, so wipe it
			.finally(() => setLoading(false));
	}, []);

	// posts email + password only, the backend figures out the role. then we save the token and the user.
	async function login(email: string, password: string) {
		const data = await api<{ token: string; user: User }>("/auth/login", {
			method: "POST",
			body: JSON.stringify({ email, password }),
		});
		setToken(data.token);
		setUser(data.user);
		return data.user;
	}

	// logging out is just forgetting the token, since the jwt lives on the client. resetting the state makes the UI update right away.
	function logout() {
		clearToken();
		setUser(null);
	}

	// NEW: re-fetches the logged in user from /auth/me. we call it after a profile save so the header and pages show the updated info. it skips the request when there's no token since the server would just reject it.
	async function refresh() {
		if (!getToken()) return; // no token means nobody is logged in, so nothing to refresh
		const data = await api<{ user: User }>("/auth/me"); // same endpoint as the first load, it returns { user }
		setUser(data.user); // new user object makes everything using useAuth() rerender
	}

	const value = {
		user,
		loading,
		isAuthenticated: !!user,
		isLoadingAuth: loading,
		navigateToLogin: () => {
			window.location.href = "/login";
		},
		login,
		logout,
		refresh, // NEW: this was the missing one. AuthValue requires it, so ts complained that the property was missing.
	};

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// custom hook so components just call useAuth(). it throws if someone forgets to wrap the app in the provider.
export function useAuth() {
	const ctx = useContext(AuthContext);
	if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
	return ctx;
}

export type AppUser = {
	// our own user type, so no import is needed and the "no exported member" error goes away.
	id?: string | number; // optional on purpose, since we don't know yet if base44 or your backend gives a string or a number.
	email?: string; // shown on the profile header and the settings page.
	fullName?: string; // used on the dashboard greeting and both forms.
	role?: "admin" | "vendor" | "customer"; // matches the role from your login token.
	account_type?: "customer" | "vendor"; // profile.tsx reads this for the select box.
	business_name?: string; // vendor only, so optional.
	market_name?: string; // the vendor's market.
	city?: string; // the vendor's city, also the fallback for default_city.
	default_city?: string; // app-settings reads this.
	default_market?: string; // the field from your last error.
	notify_price_alerts?: boolean; // the three notify fields feed the switches.
	notify_market_digest?: boolean; // optional since new accounts won't have it set.
	notify_review_updates?: boolean; // same, and the page treats missing as false.
	created_date?: string; // profile.tsx shows "Member since" from this.
};