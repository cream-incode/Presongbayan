import { createFileRoute } from "@tanstack/react-router";
import RequireRole from "@/components/auth/RequireRole";
import VendorVerificationPage from "@/features/admin/VendorVerificationPage";

export const Route = createFileRoute("/_authed/admin/vendors")({
  component: () => (
    <RequireRole role="admin">
      <VendorVerificationPage />
    </RequireRole>
  ),
});
