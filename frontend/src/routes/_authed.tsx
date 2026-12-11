import { Navigate, Outlet, useLocation } from "react-router-dom";
import { type Role, useAuth } from "@/lib/AuthContext";

// wrap routes with this to block people who aren't logged in or have the wrong role. pass roles like ["admin"] to limit it.
export function ProtectedRoute({ roles }: { roles?: Role[] }) {
	const { user, loading } = useAuth();
	const location = useLocation();

	// wait for the /auth/me check first, otherwise logged-in users would flash to /login on refresh
	if (loading) return <p className="p-8 text-center">Loading...</p>;

	// not logged in: go to login and remember where they were headed
	if (!user)
		return <Navigate to="/login" state={{ from: location.pathname }} replace />;

	// logged in but wrong role (like a customer opening the admin page): send them home
	if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;

	// all good, render the child routes
	return <Outlet />;
}
