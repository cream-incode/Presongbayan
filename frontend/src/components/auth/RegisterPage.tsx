import { Mail, User, UserPlus } from "lucide-react";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { useState, type SyntheticEvent } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, AuthLink, SubmitButton } from "@/components/auth/parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
// no OTP step anymore since our register endpoint doesn't send codes. after signing up the user just goes to log in.
export function RegisterPage() {
	const [form, setForm] = useState({
		fullName: "",
		email: "",
		password: "",
		confirmPassword: "",
		role: "customer",
	});
	const [error, setError] = useState("");
	const [success, setSuccess] = useState("");
	const [busy, setBusy] = useState(false);

	// one handler for every input, it uses the input's name to update the right field. saves us from writing 5 setters.
	const update = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
		setForm({ ...form, [e.target.name]: e.target.value });

async function submit(e: SyntheticEvent) {
	e.preventDefault();
	setError("");
	setSuccess("");
	// quick check on the client so we don't waste a request. the backend should still validate this too.
	if (form.password !== form.confirmPassword)
		return setError("Passwords do not match");
	setBusy(true);
	try {
		await api("/auth/register", {
			method: "POST",
			body: JSON.stringify(form),
		});
		// vendors can't log in until an admin approves them, so we tell them that up front
		setSuccess(
			form.role === "vendor"
				? "Account created! An admin needs to approve your vendor account before you can log in."
				: "Account created! You can log in now.",
		);
	} catch (err) {
		setError(err instanceof Error ? err.message : "Registration failed");
	} finally {
		setBusy(false);
	}
}

	return (
		<AuthLayout
			icon={UserPlus}
			title="Create your account"
			subtitle="Sign up to get started"
		>
			<AuthError>{error}</AuthError>
			{success && <p className="mb-4 text-sm text-foreground">{success}</p>}
			<form onSubmit={submit} className="space-y-4">
				<div className="space-y-2">
					<Label htmlFor="fullName">Full name</Label>
					<div className="relative">
						<User
							className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
							aria-hidden="true"
						/>
						<Input
							id="fullName"
							name="fullName"
							value={form.fullName}
							onChange={update}
							className="h-12 pl-10"
							required
						/>
					</div>
				</div>
				<div className="space-y-2">
					<Label htmlFor="email">Email</Label>
					<div className="relative">
						<Mail
							className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
							aria-hidden="true"
						/>
						<Input
							id="email"
							name="email"
							type="email"
							value={form.email}
							onChange={update}
							className="h-12 pl-10"
							required
						/>
					</div>
				</div>
				<div className="space-y-2">
					<Label htmlFor="role">I am a</Label>
					{/* only customer and vendor, admin can't sign up on their own */}
					<select
						id="role"
						name="role"
						value={form.role}
						onChange={update}
						className="h-12 w-full rounded-md border border-border bg-background px-3"
					>
						<option value="customer">Customer</option>
						<option value="vendor">Vendor</option>
					</select>
				</div>
				<div className="space-y-2">
					<Label htmlFor="password">Password</Label>
					<div className="relative">
						<Label htmlFor="password">Password</Label>
						{/* name="password" so your shared update() handler knows which field in form to change. new-password tells the browser to suggest a strong one. */}
						<PasswordInput
							id="password"
							name="password"
							autoComplete="new-password"
							value={form.password}
							onChange={update}
						/>
					</div>
				</div>
				<div className="space-y-2">
					<Label htmlFor="confirmPassword">Confirm password</Label>
					<div className="relative">
						<Label htmlFor="confirmPassword">Confirm password</Label>
						{/* same idea as above but for the confirm field. each one has its own show/hide state so toggling one doesn't affect the other. */}
						<PasswordInput
							id="confirmPassword"
							name="confirmPassword"
							autoComplete="new-password"
							value={form.confirmPassword}
							onChange={update}
						/>
					</div>
				</div>
				<SubmitButton busy={busy} busyLabel="Creating account...">
					Create account
				</SubmitButton>
			</form>
			<p className="mt-6 text-center text-sm text-muted-foreground">
				Already have an account?{" "}
				<AuthLink to="/login" returnTo="/">
					Log in
				</AuthLink>
			</p>
		</AuthLayout>
	);
}
