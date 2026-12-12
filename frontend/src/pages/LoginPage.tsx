import { Eye, EyeOff, Lock, LogIn, Mail } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AuthLayout } from "@/components/auth/AuthLayout";
import {
	AuthError,
	AuthLink,
	GoogleButton,
	OrDivider,
	SubmitButton,
} from "@/components/auth/parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "../context/AuthContext"; // adjust the path to where your friend's AuthContext file is
import { safeReturnTo } from "@/lib/authReturnTo";

export function LoginPage() {
	const returnTo = safeReturnTo();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [error, setError] = useState("");
	const [busy, setBusy] = useState(false); // stops double clicks while waiting

	const navigate = useNavigate();
	const { login } = useAuth();

	async function submit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setError("");
		setBusy(true);

		try {
			const user = await login(email, password); // POST /auth/login, saves the token

			// send each role to a page that exists in App.tsx
			const roleHome =
				user.role === "admin"
					? "/admin/review"
					: user.role === "vendor"
						? "/vendor/prices"
						: "/compare-prices";

			// if the user was sent here from a protected page, go back there instead
			navigate(returnTo && returnTo !== "/" ? returnTo : roleHome);
		} catch (err) {
			// shows the server's message, e.g. "Invalid email or password."
			setError(err instanceof Error ? err.message : "Cannot reach the server.");
		} finally {
			setBusy(false);
		}
	}

	return (
		<AuthLayout
			icon={LogIn}
			title="Welcome back"
			subtitle="Log in to your account"
		>
			<GoogleButton returnTo={returnTo} onError={setError} />
			<OrDivider />
			<AuthError>{error}</AuthError>
			<form onSubmit={submit} className="space-y-4">
				<div className="space-y-2">
					<Label htmlFor="login-email">Email</Label>
					<div className="relative">
						<Mail
							className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
							aria-hidden="true"
						/>
						<Input
							id="login-email"
							type="email"
							autoComplete="email"
							autoFocus
							placeholder="you@example.com"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							className="h-12 pl-10"
							required
						/>
					</div>
				</div>
				<div className="space-y-2">
					<div className="flex items-center justify-between">
						<Label htmlFor="login-password">Password</Label>
						<AuthLink
							to="/forgot-password"
							returnTo={returnTo}
							className="text-xs text-primary hover:underline"
						>
							Forgot password?
						</AuthLink>
					</div>
					<div className="relative">
						<Lock
							className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
							aria-hidden="true"
						/>
						<Input
							id="login-password"
							type={showPassword ? "text" : "password"}
							autoComplete="current-password"
							placeholder="••••••••"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							minLength={8}
							className="h-12 pl-10 pr-10"
							required
						/>
						<button
							type="button"
							onClick={() => setShowPassword((value) => !value)}
							className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
							aria-label={showPassword ? "Hide password" : "Show password"}
							aria-pressed={showPassword}
						>
							{showPassword ? (
								<EyeOff className="h-4 w-4" />
							) : (
								<Eye className="h-4 w-4" />
							)}
						</button>
					</div>
				</div>
				<SubmitButton busy={busy} busyLabel="Logging in...">
					Log in
				</SubmitButton>
			</form>
			<p className="mt-6 text-center text-sm text-muted-foreground">
				Don't have an account?{" "}
				<AuthLink to="/register" returnTo={returnTo}>
					Create one
				</AuthLink>
			</p>
		</AuthLayout>
	);
}

export default LoginPage; // first file used a default export, second a named one, so both work now
