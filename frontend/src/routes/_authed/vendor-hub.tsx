import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, ClipboardList, Store } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/AuthContext";
import { fetchMyProducts, submitPriceUpdate } from "@/lib/priceApi";
import PageHeader from "@/components/app/PageHeader";
import QuickPriceTable from "@/components/vendor/QuickPriceTable";
import StallManager from "@/components/vendor/StallManager";
import VendorGate from "@/components/vendor/VendorGate";

export const Route = createFileRoute("/_authed/vendor-hub")({
	head: () => ({
		meta: [
			{ title: "Vendor Hub — PresyongBayan" },
			{
				name: "description",
				content: "Manage your stalls and update the prices on your listings.",
			},
		],
	}),
	component: () => (
		<VendorGate>
			<VendorHub />
		</VendorGate>
	),
});

const STATUS = {
	approved: "verified",
	pending: "pending",
	rejected: "rejected",
	needs_update: "needs_update",
};

function VendorHub() {
	const { user } = useAuth();
	const queryClient = useQueryClient();
	const { data: products = [], isLoading } = useQuery({
		queryKey: ["my-products"],
		queryFn: fetchMyProducts,
	});
	const [submittingId, setSubmittingId] = useState<string | null>(null);

	// one row per product, in the shape QuickPriceTable already expects.
	const rows = useMemo(
		() =>
			products
				.map((p) => ({
					product_id: String(p.id),
					product_name: p.name,
					emoji: "",
					unit: `per ${p.unit}`,
					last_price: p.currentPrice,
					status: STATUS[p.approvalStatus] ?? p.approvalStatus,
					last_updated: p.lastUpdated,
				}))
				.sort((a, b) => a.product_name.localeCompare(b.product_name)),
		[products],
	);

	const submit = useMutation({
		mutationFn: submitPriceUpdate,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["prices"] });
			toast.success("Price sent for review");
		},
		onError: (error: Error) => toast.error(error.message),
		onSettled: () => setSubmittingId(null),
	});

	const handleUpdate = (row, price: number) => {
		if (!price || price <= 0)
			return toast.error("Enter a price greater than zero");
		setSubmittingId(row.product_id);
		submit.mutate({ productId: Number(row.product_id), proposedPrice: price });
	};

	return (
		<>
			<PageHeader
				eyebrow="Vendor hub"
				title={user?.fullName || "Your store"}
				description="Manage your stalls and refresh the prices on your products. Every update is reviewed before buyers see it."
				actions={
					<Link
						to="/vendor/submit"
						className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
					>
						Add a new product <ArrowRight className="h-4 w-4" />
					</Link>
				}
			/>

			<div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
				<div className="grid gap-6 lg:grid-cols-[20rem_1fr] lg:items-start">
					<div>
						<StallManager />
						<Link
							to="/vendor/history"
							className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-emerald-800 hover:text-primary"
						>
							<ClipboardList className="h-3.5 w-3.5" /> Submission history
						</Link>
					</div>

					<div>
						<div className="flex flex-wrap items-end justify-between gap-2 pb-4">
							<div>
								<h2 className="font-heading text-lg font-bold">
									Quick price update
								</h2>
								<p className="text-xs text-muted-foreground">
									The current price stays public until an administrator approves
									your new one.
								</p>
							</div>
							<p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
								{rows.length} listings
							</p>
						</div>

						{isLoading ? (
							<div className="h-64 animate-pulse rounded-2xl border border-border bg-secondary/60" />
						) : rows.length === 0 ? (
							<div className="rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
								<span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[hsl(var(--pale-sage))] text-primary">
									<Store className="h-5 w-5" strokeWidth={1.7} />
								</span>
								<h2 className="mt-5 text-lg font-bold">No listings yet</h2>
								<p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
									Add a stall, then add your first product.
								</p>
								<Link
									to="/vendor/submit"
									className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
								>
									Add a product
								</Link>
							</div>
						) : (
							<QuickPriceTable
								rows={rows}
								onSubmit={handleUpdate}
								submittingId={submittingId}
							/>
						)}
					</div>
				</div>
			</div>
		</>
	);
}
