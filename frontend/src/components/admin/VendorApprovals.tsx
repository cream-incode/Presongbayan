import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, CircleSlash } from "lucide-react";
import { toast } from "sonner";
import { decideVendor, fetchVendorsByStatus } from "@/lib/priceApi";
import { Button } from "@/components/ui/button";

export default function VendorApprovals() {
	const queryClient = useQueryClient();
	const { data: vendors = [], isLoading } = useQuery({
		queryKey: ["vendors", "pending"],
		queryFn: () => fetchVendorsByStatus("pending"),
	});

	const decide = useMutation({
		mutationFn: ({
			id,
			status,
		}: {
			id: number;
			status: "approved" | "rejected";
		}) => decideVendor(id, status),
		onSuccess: (_d, { status }) => {
			queryClient.invalidateQueries({ queryKey: ["vendors"] });
			queryClient.invalidateQueries({ queryKey: ["prices"] });
			toast.success(
				status === "approved" ? "Vendor approved" : "Vendor rejected",
			);
		},
		onError: (error: Error) => toast.error(error.message),
	});

	return (
		<div className="rounded-2xl border border-border bg-white">
			<div className="flex items-center justify-between border-b border-border px-5 py-3.5">
				<p className="text-sm font-bold">
					Vendor accounts waiting for approval
				</p>
				<span className="rounded-full bg-[#EDF2F7] px-2.5 py-1 text-[11px] font-bold text-[#3F5A72]">
					{vendors.length} waiting
				</span>
			</div>
			{isLoading ? (
				<div className="h-24 animate-pulse bg-secondary/60" />
			) : vendors.length === 0 ? (
				<p className="px-5 py-10 text-center text-sm text-muted-foreground">
					No vendor accounts are waiting.
				</p>
			) : (
				<ul className="divide-y divide-border">
					{vendors.map((vendor) => (
						<li
							key={vendor.id}
							className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
						>
							<div className="min-w-0">
								<p className="truncate text-sm font-semibold">
									{vendor.fullName}
								</p>
								<p className="truncate text-[11px] text-muted-foreground">
									{vendor.email}
								</p>
							</div>
							<div className="flex gap-2">
								<Button
									size="sm"
									className="rounded-full"
									disabled={decide.isPending}
									onClick={() =>
										decide.mutate({ id: vendor.id, status: "approved" })
									}
								>
									<BadgeCheck className="mr-1 h-3.5 w-3.5" /> Approve
								</Button>
								<Button
									size="sm"
									variant="outline"
									className="rounded-full border-[#EFD3CE] text-[#8E3B31] hover:bg-[#FBEDEA]"
									disabled={decide.isPending}
									onClick={() =>
										decide.mutate({ id: vendor.id, status: "rejected" })
									}
								>
									<CircleSlash className="mr-1 h-3.5 w-3.5" /> Reject
								</Button>
							</div>
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
