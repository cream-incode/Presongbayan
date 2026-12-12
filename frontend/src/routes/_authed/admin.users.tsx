import { createFileRoute } from "@tanstack/react-router";
import RequireRole from "@/components/auth/RequireRole";
import UserManagementPage from "@/admin/UserManagementPage"; // change to wherever you saved the page

// the dot in the filename (admin.users) is what makes the url /admin/users
export const Route = createFileRoute("/_authed/admin/users")({
	head: () => ({
		meta: [{ title: "User management — PresyongBayan" }],
	}),
	// same guard as admin.index.tsx, so only admins see it
	component: () => (
		<RequireRole role="admin">
			<UserManagementPage />
		</RequireRole>
	),
});
