import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createFileRoute } from "@tanstack/react-router";
import { BadgeCheck, CircleSlash, RefreshCw, Inbox } from "lucide-react";
import { toast } from "sonner";
import { usePrices } from "@/hooks/useCatalog";
import { useSubmissionQueue } from "@/hooks/useBackendPrices"; // NEW: the review queue now comes from /api/admin/submissions. it has new products and price changes in one list.
import { reviewSubmission } from "@/lib/priceApi"; // NEW: sends the admin's decision and note to our server.
import { peso, shortDate } from "@/lib/format"; // isoDaysAgo is gone because the server sets the review and update dates itself.
import PageHeader from "@/components/app/PageHeader";
import ReliabilityBadge from "@/components/ReliabilityBadge";
import RequireRole from "@/components/auth/RequireRole";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authed/admin/review")({
	head: () => ({
		meta: [
			{ title: "Price Review — PresyongBayan" },
			{
				name: "description",
				content:
					"Approve, reject or request corrections on submitted market prices.",
			},
		],
	}),
	component: AdminReviewPage,
});

function AdminReviewPage() {
	return (
		<RequireRole role="admin">
			<AdminReview />
		</RequireRole>
	);
}

function AdminReview() {
	const { data: prices } = usePrices(); // still used for the history list below. it's the approved prices from the catalog.
	const { data: queueData, isLoading } = useSubmissionQueue(); // the queue from our server. it only works with an admin token, which RequireRole already makes sure of.
	const queryClient = useQueryClient();
	const [selectedId, setSelectedId] = useState(null);
	const [note, setNote] = useState("");

	const records = prices ?? [];
	const queue = queueData ?? []; // the server already sends only pending and needs_update items, oldest first, so the old filter and sort aren't needed anymore.

	const selected =
		queue.find((record) => record.id === selectedId) ?? queue[0] ?? null;
	const history = selected
		? records
				.filter((record) => record.product_id === selected.product_id)
				.sort(
					(a, b) =>
						new Date(b.last_updated ?? 0).getTime() -
						new Date(a.last_updated ?? 0).getTime(),
				)
		: [];

	useEffect(() => {
		setNote(selected?.review_note ?? "");
	}, [selected?.id, selected?.review_note]);

	const review = useMutation<
		void,
		Error,
		{ status: "verified" | "needs_update" | "rejected" }
	>({
		mutationFn: async ({ status }) => {
			await reviewSubmission({
				kind: selected.kind,
				refId: selected.ref_id,
				status,
				note: note.trim(),
			}); // kind (product or price) and ref_id tell the server which table to update. the server fills in who reviewed it and when.
		},
		onSuccess: (_data, variables) => {
			queryClient.invalidateQueries({ queryKey: ["submission-queue"] }); // refreshes the queue so the reviewed item disappears.
			queryClient.invalidateQueries({ queryKey: ["prices"] }); // refreshes the public prices, because an approval changes what buyers see.
			setSelectedId(null);
			setNote("");
			toast.success(
				variables.status === "verified"
					? "Price verified and published"
					: variables.status === "needs_update"
						? "Correction requested"
						: "Submission rejected",
			);
		},
		onError: (error) =>
			toast.error(error.message || "Could not update that submission."), // shows the server's own message, like "Please write what needs to be corrected."
	});

	return (
		<>
			<PageHeader
				eyebrow="Administrator workspace"
				title="Price review"
				description="Check the product, the unit and the market before approving. Verified prices are the only ones buyers are told to trust."
				actions={
					<Link
						to="/admin"
						className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-5 py-2.5 text-sm font-semibold text-primary transition hover:border-emerald-700/30"
					>
						Back to dashboard
					</Link>
				}
			/>

			<div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
				{isLoading ? (
					<div className="grid gap-4 lg:grid-cols-[20rem_1fr]">
						<div className="h-80 animate-pulse rounded-2xl bg-secondary/70" />
						<div className="h-80 animate-pulse rounded-2xl bg-secondary/50" />
					</div>
				) : queue.length === 0 ? (
					<div className="rounded-2xl border border-border bg-white px-6 py-16 text-center">
						<span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#E8F4EB] text-[#1B5B3B]">
							<BadgeCheck className="h-5 w-5" strokeWidth={1.8} />
						</span>
						<h2 className="mt-5 text-lg font-bold">Queue is clear</h2>
						<p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
							Every submission has been reviewed. New vendor submissions will
							appear here immediately.
						</p>
						<Button asChild className="mt-6 rounded-full" variant="outline">
							<Link to="/vendor/submit">Try the vendor submission form</Link>
						</Button>
					</div>
				) : (
					<div className="grid gap-5 lg:grid-cols-[20rem_1fr] lg:items-start">
						<div className="rounded-2xl border border-border bg-white">
							<div className="flex items-center justify-between border-b border-border px-4 py-3">
								<p className="text-sm font-bold">Waiting for review</p>
								<span className="rounded-full bg-[#EDF2F7] px-2 py-0.5 text-[11px] font-bold text-[#3F5A72]">
									{queue.length}
								</span>
							</div>
							<ul className="max-h-[28rem] divide-y divide-border overflow-y-auto">
								{queue.map((record) => (
									<li key={record.id}>
										<button
											type="button"
											onClick={() => setSelectedId(record.id)}
											className={`w-full px-4 py-3 text-left transition ${
												selected?.id === record.id
													? "bg-[hsl(var(--pale-sage))]"
													: "hover:bg-[hsl(var(--ivory))]"
											}`}
										>
											<p className="truncate text-sm font-semibold">
												{record.product_name}
											</p>
											<p className="truncate text-[11px] text-muted-foreground">
												{record.vendor_name} · {record.market_name}
											</p>
											<div className="mt-1.5 flex items-center justify-between gap-2">
												<span className="text-xs font-bold text-primary">
													{peso(record.price)}
												</span>
												<ReliabilityBadge status={record.status} />
											</div>
										</button>
									</li>
								))}
							</ul>
						</div>

						<div className="space-y-4">
							<div className="rounded-2xl border border-border bg-white p-5 sm:p-6">
								<div className="flex flex-wrap items-start justify-between gap-3">
									<div>
										<p className="text-[11px] font-bold uppercase tracking-[0.13em] text-emerald-800">
											Submission under review
										</p>
										<h2 className="mt-1 font-heading text-xl font-extrabold">
											{selected.product_name}
										</h2>
										<p className="text-sm text-muted-foreground">
											{selected.vendor_name} · {selected.market_name}
											{selected.city ? `, ${selected.city}` : ""}
										</p>
									</div>
									<ReliabilityBadge status={selected.status} />
								</div>

								<dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
									{[
										["Price", peso(selected.price)],
										["Unit", selected.unit],
										["Submitted", shortDate(selected.submitted_date)],
										["Last updated", shortDate(selected.last_updated)],
									].map(([label, value]) => (
										<div
											key={label}
											className="rounded-xl bg-[hsl(var(--ivory))] p-3"
										>
											<dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
												{label}
											</dt>
											<dd className="mt-1 text-sm font-semibold text-foreground">
												{value}
											</dd>
										</div>
									))}
								</dl>

								{selected.kind === "price" && ( // NEW: only price changes show this. the admin can see what the live price is right now before approving the new one.
									<p className="mt-4 rounded-xl bg-[hsl(var(--pale-sage))] p-3 text-xs leading-relaxed text-primary/80">
										<span className="font-bold">Price change:</span> the live
										price is {peso(selected.current_price)} and the vendor is
										asking for {peso(selected.price)}.
									</p>
								)}

								{selected.kind === "product" && ( // NEW: a brand-new listing gets its own hint, so the admin knows approving it also makes the product public.
									<p className="mt-4 rounded-xl bg-[hsl(var(--pale-sage))] p-3 text-xs leading-relaxed text-primary/80">
										<span className="font-bold">New product:</span> approving
										this lists the product publicly at the price shown.
									</p>
								)}

								<div className="mt-5">
									<label
										htmlFor="review-note"
										className="text-xs font-semibold text-muted-foreground"
									>
										Review note (shown to the vendor)
									</label>
									<Textarea
										id="review-note"
										value={note}
										onChange={(event) => setNote(event.target.value)}
										placeholder="e.g. unit should be per kg, not per sack"
										className="mt-1.5 min-h-[80px] rounded-xl text-sm"
									/>
								</div>

								<div className="mt-5 flex flex-wrap gap-2">
									<Button
										className="rounded-full"
										onClick={() => review.mutate({ status: "verified" })}
										disabled={review.isPending}
									>
										<BadgeCheck className="mr-1.5 h-4 w-4" /> Approve &amp;
										verify
									</Button>
									<Button
										variant="outline"
										className="rounded-full border-[#F0DCB8] text-[#855A18] hover:bg-[#FBF3E4]"
										onClick={() => review.mutate({ status: "needs_update" })}
										disabled={review.isPending || !note.trim()} // NEW: the server refuses a correction request with no note, so we turn the button off until there's one.
									>
										<RefreshCw className="mr-1.5 h-4 w-4" /> Request correction
									</Button>
									<Button
										variant="outline"
										className="rounded-full border-[#EFD3CE] text-[#8E3B31] hover:bg-[#FBEDEA]"
										onClick={() => review.mutate({ status: "rejected" })}
										disabled={review.isPending}
									>
										<CircleSlash className="mr-1.5 h-4 w-4" /> Reject
									</Button>
								</div>
								<p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
									Approving marks the record Verified and updates its
									last-updated date. Rejected records are hidden from buyers but
									stay in the vendor&apos;s history.
								</p>
							</div>

							<div className="rounded-2xl border border-border bg-white">
								<div className="border-b border-border px-5 py-3.5">
									<p className="text-sm font-bold">
										Submission history · {selected.product_name}
									</p>
								</div>
								<ul className="divide-y divide-border">
									{history.length === 0 && (
										<li className="flex items-center gap-2 px-5 py-8 text-sm text-muted-foreground">
											<Inbox className="h-4 w-4" /> No other records for this
											product.
										</li>
									)}
									{history.map((record) => (
										<li
											key={record.id}
											className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
										>
											<div className="min-w-0">
												<p className="truncate text-sm font-medium">
													{record.vendor_name} · {record.market_name}
												</p>
												<p className="text-[11px] text-muted-foreground">
													{peso(record.price)} {record.unit} · updated{" "}
													{shortDate(record.last_updated)}
												</p>
											</div>
											<ReliabilityBadge status={record.status} />
										</li>
									))}
								</ul>
							</div>
						</div>
					</div>
				)}
			</div>
		</>
	);
}
