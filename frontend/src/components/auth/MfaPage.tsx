import { Lock } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthLink } from "@/components/auth/parts";
import { safeReturnTo } from "@/lib/authReturnTo";

export function MfaPage() {
  const returnTo = safeReturnTo();
  return (
    <AuthLayout
      icon={Lock}
      title="Two-step verification"
      subtitle="Additional account security will be available once backend authentication is integrated."
    >
      <p className="text-center text-sm text-muted-foreground">
        Two-step verification is not available yet. Please return to the login page.
      </p>
      <AuthLink
        to="/login"
        returnTo={returnTo}
        className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90"
      >
        Return to login
      </AuthLink>
    </AuthLayout>
  );
}