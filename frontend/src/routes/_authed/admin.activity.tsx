import { createFileRoute } from "@tanstack/react-router";
import RequireRole from "@/components/auth/RequireRole";
import ActivityLogPage from "@/features/admin/ActivityLogPage";

export const Route = createFileRoute("/_authed/admin/activity")({
  component: () => (
    <RequireRole role="admin">
      <ActivityLogPage />
    </RequireRole>
  ),
});
