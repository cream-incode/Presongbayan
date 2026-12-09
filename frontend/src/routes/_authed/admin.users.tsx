import { createFileRoute } from "@tanstack/react-router";
import RequireRole from "@/components/auth/RequireRole";
import UserManagementPage from "@/features/admin/UserManagementPage";

export const Route = createFileRoute("/_authed/admin/users")({
  component: () => (
    <RequireRole role="admin">
      <UserManagementPage />
    </RequireRole>
  ),
});
