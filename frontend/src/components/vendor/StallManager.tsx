import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Store, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { createStall, deleteStall, fetchMarkets, fetchMyStalls } from "@/lib/priceApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function StallManager() {
	const queryClient = useQueryClient();
	const { data: markets = [] } = useQuery({ queryKey: ["markets"], queryFn: fetchMarkets });
	const { data: stalls = [], isLoading } = useQuery({ queryKey: ["my-stalls"], queryFn: fetchMyStalls });

	const [marketId, setMarketId] = useState("");
	const [stallName, setStallName] = useState("");

	const refresh = () => queryClient.invalidateQueries({ queryKey: ["my-stalls"] });
	const marketName = (id: number) => markets.find((m) => m.id === id)?.marketName ?? "Unknown market";

	const add = useMutation({
		mutationFn: createStall,
		onSuccess: () => {
			refresh();
			setStallName("");
			toast.success("Stall added");
		},
		onError: (error: Error) => toast.error(error.message), // shows the backend's own message
	});

	const remove = useMutation({
		mutationFn: deleteStall,
		onSuccess: () => {
			refresh();
			toast.success("Stall removed");
		},
		onError: (error: Error) => toast.error(error.message), // e.g. stall still has products
	});

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		if (!marketId) return toast.error("Choose a market first");
		if (!stallName.trim()) return toast.error("Enter a stall name");
		add.mutate({ marketId: Number(marketId), stallName: stallName.trim() });
	};

	return (
		<div className="rounded-2xl border border-border bg-white p-5">
			<div className="flex items-center gap-2">
				<Store className="h-4 w-4 text-emerald-800" />
				<h2 className="text-sm font-bold">My stalls</h2>
			</div>
			<p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
				Every product you list belongs to one of your stalls.
			</p>

			{isLoading ? (
				<div className="mt-4 h-16 animate-pulse rounded-xl bg-secondary/70" />
			) : stalls.length === 0 ? (
				<p className="mt-4 text-xs text-muted-foreground">No stalls yet. Add your first one below.</p>
			) : (
				<ul className="mt-4 divide-y divide-border rounded-xl border border-border">
					{stalls.map((stall) => (
						<li key={stall.id} className="flex items-center justify-between gap-2 px-3 py-2.5">
							<div className="min-w-0">
								<p className="truncate text-sm font-semibold">{stall.stallName}</p>
								<p className="text-[11px] text-muted-foreground">{marketName(stall.marketId)}</p>
							</div>
							<Button
								size="icon"
								variant="ghost"
								className="h-8 w-8 rounded-full text-muted-foreground hover:text-[#8E3B31]"
								aria-label={`Delete ${stall.stallName}`}
								disabled={remove.isPending}
								onClick={() => remove.mutate(stall.id)}
							>
								<Trash2 className="h-3.5 w-3.5" />
							</Button>
						</li>
					))}
				</ul>
			)}

			<form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
				<div>
					<Label className="text-xs font-semibold text-muted-foreground">Market</Label>
					<select
						value={marketId}
						onChange={(event) => setMarketId(event.target.value)}
						className="mt-1.5 h-11 w-full rounded-xl border border-input bg-transparent px-3 text-sm shadow-sm"
					>
						<option value="">Choose a market</option>
						{markets.map((m) => (
							<option key={m.id} value={m.id}>
								{m.marketName} · {m.location}
							</option>
						))}
					</select>
				</div>
				<div>
					<Label htmlFor="stall_name" className="text-xs font-semibold text-muted-foreground">
						Stall name
					</Label>
					<Input
						id="stall_name"
						value={stallName}
						onChange={(event) => setStallName(event.target.value)}
						placeholder="Stall 12 – Aling Nena Rice"
						className="mt-1.5 h-11 rounded-xl"
					/>
				</div>
				<Button type="submit" className="w-full rounded-full" disabled={add.isPending}>
					{add.isPending ? "Adding…" : "Add stall"}
				</Button>
			</form>
		</div>
	);
}