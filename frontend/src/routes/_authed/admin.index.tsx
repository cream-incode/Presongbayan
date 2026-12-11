import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Store, Clock, XCircle, ClipboardList } from "lucide-react";
import { usePrices } from "@/hooks/useCatalog";
import { useSubmissionQueue } from "@/hooks/useBackendPrices";
import { fetchVendorsByStatus } from "@/lib/priceApi";
import { peso } from "@/lib/format";
import PageHeader from "@/components/app/PageHeader";
import StatCard from "@/components/app/StatCard";
import ReliabilityBadge from "@/components/ReliabilityBadge";
import RequireRole from "@/components/auth/RequireRole";
import VendorApprovals from "@/components/admin/VendorApprovals";

export const Route = createFileRoute("/_authed/admin/")({
	head: () => ({
		meta: [
			{ title: "Admin Dashboard — PresyongBayan" },
			{
				name: "description",
				content: "Vendor approvals, price submissions and the review queue.",
			},
		],
	}),
	component: () => (
		<RequireRole role="admin">
			<AdminDashboard />
		</RequireRole>
	),
});

function AdminDashboard() {
	const { data: prices = [], isLoading: loadingPrices } = usePrices();
	const { data: queue = [] } = useSubmissionQueue();
	const pending = useQuery({
		queryKey: ["vendors", "pending"],
		queryFn: () => fetchVendorsByStatus("pending"),
	});
	const approved = useQuery({
		queryKey: ["vendors", "approved"],
		queryFn: () => fetchVendorsByStatus("approved"),
	});
	const rejected = useQuery({
		queryKey: ["vendors", "rejected"],
		queryFn: () => fetchVendorsByStatus("rejected"),
	});

	const n = (q: { data?: unknown[]; isLoading: boolean }) =>
		q.isLoading ? "…" : `${q.data?.length ?? 0}`;

	return (
		<>
			<PageHeader
				eyebrow="Administrator workspace"
				title="Market data health"
				description="Which vendors need approval, what has been submitted, and what still needs a reviewer."
				actions={
					<Link
						to="/admin/review"
						className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
					>
						Open review queue <ArrowRight className="h-4 w-4" />
					</Link>
				}
			/>

			<div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
				<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
					<StatCard
						label="Vendors waiting"
						value={n(pending)}
						hint="Accounts to approve"
						icon={Clock}
						accent="text-[#3F5A72]"
					/>
					<StatCard
						label="Approved vendors"
						value={n(approved)}
						hint="Can list products"
						icon={Store}
						accent="text-emerald-700"
					/>
					<StatCard
						label="Rejected vendors"
						value={n(rejected)}
						hint="Not approved"
						icon={XCircle}
						accent="text-[#8E3B31]"
					/>
					<StatCard
						label="Public prices"
						value={loadingPrices ? "…" : `${prices.length}`}
						hint="Visible to buyers"
						icon={ClipboardList}
					/>
				</div>

				<div className="mt-6">
					<VendorApprovals />
				</div>

				<div className="mt-6 rounded-2xl border border-border bg-white">
					<div className="flex items-center justify-between border-b border-border px-5 py-3.5">
						<p className="text-sm font-bold">Product and price review queue</p>
						<span className="rounded-full bg-[#EDF2F7] px-2.5 py-1 text-[11px] font-bold text-[#3F5A72]">
							{queue.length} waiting
						</span>
					</div>
					{queue.length === 0 ? (
						<p className="px-5 py-10 text-center text-sm text-muted-foreground">
							The queue is clear.
						</p>
					) : (
						<ul className="divide-y divide-border">
							{queue.slice(0, 5).map((record) => (
								<li
									key={record.id}
									className="flex items-center justify-between gap-3 px-5 py-3.5"
								>
									<div className="min-w-0">
										<p className="truncate text-sm font-semibold">
											{record.product_name}{" "}
											<span className="text-[10px] font-medium uppercase text-muted-foreground">
												{record.kind === "product"
													? "New product"
													: "Price change"}
											</span>
										</p>
										<p className="truncate text-[11px] text-muted-foreground">
											{record.vendor_name} · {record.market_name} ·{" "}
											{peso(record.price)}
										</p>
									</div>
									<ReliabilityBadge status={record.status} />
								</li>
							))}
						</ul>
					)}
					<div className="border-t border-border px-5 py-3">
						<Link
							to="/admin/review"
							className="text-xs font-semibold text-emerald-800 hover:text-primary"
						>
							Review submissions →
						</Link>
					</div>
				</div>
			</div>
		</>
	);
}
