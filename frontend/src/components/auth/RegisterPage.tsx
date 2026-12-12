import { Eye, EyeOff, Lock, Mail, UserPlus } from "lucide-react";
import { useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, AuthLink, GoogleButton, OrDivider, SubmitButton } from "@/components/auth/parts";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { base44 } from "@/api/base44Client";
import { safeReturnTo } from "@/lib/authReturnTo";

export function RegisterPage() {
  const returnTo = safeReturnTo();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function register(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      await base44.auth.register({ email: email.trim(), password });
      setOtpSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create your account.");
    } finally {
      setBusy(false);
    }
  }

  async function verify(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!otp.trim()) {
      setError("Enter the verification code sent to your email.");
      return;
    }

    setBusy(true);

    try {
      await base44.auth.verifyOtp({
        email: email.trim(),
        otpCode: otp.trim(),
      });
      setEmailVerified(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to verify your email. Please try again.");
      setBusy(false);
      return;
    }

    try {
      await base44.auth.loginViaEmailPassword(email.trim(), password);
      window.location.assign(returnTo);
    } catch {
      setError("Your email is verified, but automatic sign-in failed. Please log in using your account.");
      setBusy(false);
    }
  }

  async function resend() {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      await base44.auth.resendOtp(email.trim());
      setNotice("A new verification code has been sent.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to resend the verification code.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      icon={UserPlus}
      title={emailVerified ? "Email verified" : otpSent ? "Verify your email" : "Create your account"}
      subtitle={emailVerified ? "Your account is ready. Sign in to continue." : otpSent ? `Enter the verification code sent to ${email}.` : "Sign up to get started"}
    >
      {!otpSent && (
        <>
          <GoogleButton returnTo={returnTo} onError={setError} />
          <OrDivider />
        </>
      )}
      <AuthError>{error}</AuthError>
      {notice && (
        <div role="status" aria-live="polite" className="mb-4 rounded-lg bg-primary/10 p-3 text-sm text-primary">
          {notice}
        </div>
      )}

      {otpSent && !emailVerified ? (
        <form onSubmit={verify} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="register-otp">Email verification code</Label>
            <Input id="register-otp" inputMode="numeric" autoComplete="one-time-code" autoFocus placeholder="Enter verification code" value={otp} onChange={(e) => setOtp(e.target.value)} className="h-12" required />
          </div>
          <SubmitButton busy={busy} busyLabel="Verifying...">Verify email</SubmitButton>
          <button type="button" onClick={resend} disabled={busy} className="w-full text-sm font-medium text-primary hover:underline disabled:opacity-50">
            Resend verification code
          </button>
        </form>
      ) : emailVerified ? (
        <div className="space-y-4 text-center">
          <p className="text-sm text-muted-foreground">
            Your email has been verified. You can now sign in using your account.
          </p>
          <AuthLink to="/login" returnTo={returnTo} className="font-medium text-primary hover:underline">
            Continue to log in
          </AuthLink>
        </div>
      ) : (
        <form onSubmit={register} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="register-email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input id="register-email" type="email" autoComplete="email" autoFocus placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 pl-10" required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="register-password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input id="register-password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Create a password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 pl-10 pr-10" required />
              <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}>
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="register-confirm">Confirm password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input id="register-confirm" type={showConfirm ? "text" : "password"} autoComplete="new-password" placeholder="Confirm your password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-12 pl-10 pr-10" required />
              <button type="button" onClick={() => setShowConfirm((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" aria-label={showConfirm ? "Hide confirmation password" : "Show confirmation password"} aria-pressed={showConfirm}>
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <SubmitButton busy={busy} busyLabel="Creating account...">Create account</SubmitButton>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <AuthLink to="/login" returnTo={returnTo}>Log in</AuthLink>
      </p>
    </AuthLayout>
  );
}
