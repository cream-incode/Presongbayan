// base url comes from .env so we can change it later without touching code. the fallback is just for local dev.
// same var apiRequest uses, so every file points at the same place. it already ends in /api on render.
const API_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000/api";
// we keep the jwt in localStorage so the user stays logged in after a refresh. the key name is just a label we made up.
const TOKEN_KEY = "token";

// small helpers so no other file has to know where the token lives. if we switch storage later we only edit these.
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) =>
	localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// one fetch wrapper for the whole app. it adds the json header + the bearer token automatically and throws the backend's message on errors.
export async function api<T>(
	path: string,
	options: RequestInit = {},
): Promise<T> {
	// grab the token (if any) so protected routes like /auth/me and /prices work. no token just means no Authorization header.
	const token = getToken();

	const res = await fetch(`${API_URL}${path}`, {
		...options, // spread first so method/body from the caller get kept
		headers: {
			"Content-Type": "application/json", // express.json() needs this to read req.body
			...(token && { Authorization: `Bearer ${token}` }), // matches what requireAuth() expects
			...options.headers,
		},
	});

	// some error responses might have no body, so the catch gives us an empty object instead of crashing
	const data = await res.json().catch(() => ({}));

	// fetch doesn't throw on 400/401/403 by itself, so we do it. the backend sends { message } so we show that to the user.
	if (!res.ok) throw new Error(data.message || "Something went wrong.");

	return data as T;
}
