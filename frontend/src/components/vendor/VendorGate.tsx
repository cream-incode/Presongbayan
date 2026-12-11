import { Store } from "lucide-react"; // the icon in the circle.
import { useAuth } from "@/lib/AuthContext"; // gives us the logged-in user. we read its role and approvalStatus.
import { Button } from "@/components/ui/button"; // your button component.

// the old version let any customer flip themselves into a vendor with base44.auth.updateMe. on our server vendors register separately and an admin approves them, so this gate only checks that.
export default function VendorGate({ children }) {
	const { user } = useAuth(); // user is null when logged out.

	if (user?.role === "vendor" && user.approvalStatus === "approved")
		return children; // approved vendors get the real page. the ?. keeps it from crashing when user is null.

	// the three situations that need a message instead of the page.
	const isPendingVendor =
		user?.role === "vendor" && user.approvalStatus === "pending"; // registered but the admin hasn't decided yet.
	const isRejectedVendor =
		user?.role === "vendor" && user.approvalStatus === "rejected"; // the admin said no.

	const title = isPendingVendor
		? "Your vendor account is waiting for approval"
		: isRejectedVendor
			? "Your vendor account was not approved"
			: "Vendor tools need a vendor account"; // everyone else, like customers, admins and logged-out visitors.

	const body = isPendingVendor
		? "An administrator needs to approve your account before you can submit prices. You'll be able to use these tools as soon as that happens."
		: isRejectedVendor
			? "An administrator reviewed your registration and did not approve it. Please contact the PresyongBayan team if you think this is a mistake."
			: "Vendor tools are only for registered, approved vendors. Create a vendor account and an administrator will review it.";

	return (
		<div className="mx-auto w-full max-w-2xl px-4 py-20 sm:px-6">
			<div className="rounded-3xl border border-border bg-white p-8 text-center">
				<span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[hsl(var(--pale-sage))] text-primary">
					<Store className="h-6 w-6" strokeWidth={1.7} />
				</span>
				<h1 className="mt-6 text-2xl font-bold">{title}</h1>
				<p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
					{body}
				</p>

				{!isPendingVendor &&
					!isRejectedVendor && ( // only offer the register button to people who aren't vendors yet.
						<Button asChild className="mt-7 rounded-full">
							<a href="/register">Register as a vendor</a>{" "}
							{/* ASSUMPTION: your register page lives at /register. change it if your route is different. */}
						</Button>
					)}
			</div>
		</div>
	);
}
