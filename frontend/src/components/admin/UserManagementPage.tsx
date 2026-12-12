import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RefreshCw, Search, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	fetchAdminUsers,
	updateUserStatus,
	type AdminUser,
	type UserRole,
	type UserStatus,
} from "@/services/adminManagement";

const ROLES: UserRole[] = ["customer", "vendor", "admin"];

export default function UserManagementPage() {
	const queryClient = useQueryClient();
	const [search, setSearch] = useState("");
	const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all");
	const [statusFilter, setStatusFilter] = useState<UserStatus | "all">("all");

	const query = useQuery({
		queryKey: ["admin", "users"],
		queryFn: fetchAdminUsers,
		retry: false,
	});

	// refresh the list after a change
	const onSuccess = () =>
		queryClient.invalidateQueries({ queryKey: ["admin", "users"] });

	// role + id both needed because ids repeat across the 3 tables
	const statusMutation = useMutation({
		mutationFn: (v: { role: UserRole; id: number; status: UserStatus }) =>
			updateUserStatus(v.role, v.id, v.status),
		onSuccess,
	});

	const users = query.data ?? [];

	const filtered = useMemo(() => {
		const q = search.trim().toLowerCase();
		return users.filter((u: AdminUser) => {
			const matchesSearch =
				!q ||
				u.name.toLowerCase().includes(q) ||
				u.email.toLowerCase().includes(q);
			const matchesRole = roleFilter === "all" || u.role === roleFilter;
			const matchesStatus = statusFilter === "all" || u.status === statusFilter;
			return matchesSearch && matchesRole && matchesStatus;
		});
	}, [users, search, roleFilter, statusFilter]);

	const mutationError = statusMutation.error as Error | null;

	return (
		<main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
			<p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
				Administration
			</p>
			<h1 className="mt-2 text-3xl font-extrabold tracking-tight">
				User management
			</h1>
			<p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
				Review account roles and account status. Vendor privileges should only
				follow a verified application decision.
			</p>

			<section className="mt-8 rounded-2xl border border-border bg-white p-6">
				{/* toolbar */}
				<div className="flex flex-wrap items-center gap-3">
					<div className="relative min-w-[220px] flex-1">
						<Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
						<input
							value={search}
							onChange={(e) => setSearch(e.target.value)}
							placeholder="Search name or email"
							className="w-full rounded-full border border-border py-2 pl-9 pr-3 text-sm"
						/>
					</div>
					<select
						value={roleFilter}
						onChange={(e) => setRoleFilter(e.target.value as UserRole | "all")}
						className="rounded-full border border-border px-3 py-2 text-sm"
					>
						<option value="all">All roles</option>
						{ROLES.map((r) => (
							<option key={r} value={r}>
								{r}
							</option>
						))}
					</select>
					<select
						value={statusFilter}
						onChange={(e) =>
							setStatusFilter(e.target.value as UserStatus | "all")
						}
						className="rounded-full border border-border px-3 py-2 text-sm"
					>
						<option value="all">All statuses</option>
						<option value="active">active</option>
						<option value="suspended">suspended</option>
					</select>
					<Button
						type="button"
						variant="outline"
						size="sm"
						className="rounded-full"
						onClick={() => void query.refetch()}
						disabled={query.isFetching}
					>
						<RefreshCw
							className={`mr-2 h-4 w-4 ${query.isFetching ? "animate-spin" : ""}`}
						/>
						Refresh
					</Button>
				</div>

				{mutationError && (
					<p className="mt-4 text-sm text-red-600">{mutationError.message}</p>
				)}

				{/* states: loading, error, empty, table */}
				{query.isPending ? (
					<p className="mt-6 text-sm text-muted-foreground">Loading users…</p>
				) : query.isError ? (
					<div className="mt-6 flex items-start gap-3">
						<Users className="mt-1 h-5 w-5 text-emerald-700" />
						<div>
							<h2 className="font-semibold">Couldn't load users</h2>
							<p className="mt-1 text-sm text-muted-foreground">
								{query.error instanceof Error
									? query.error.message
									: "User records are unavailable."}
							</p>
						</div>
					</div>
				) : filtered.length === 0 ? (
					<p className="mt-6 text-sm text-muted-foreground">
						No users match your filters.
					</p>
				) : (
					<div className="mt-6 overflow-x-auto">
						<p className="mb-2 text-xs text-muted-foreground">
							Showing {filtered.length} of {users.length} users
						</p>
						<table className="w-full text-left text-sm">
							<thead className="border-b border-border text-xs uppercase text-muted-foreground">
								<tr>
									<th className="py-2 pr-4">Name</th>
									<th className="py-2 pr-4">Email</th>
									<th className="py-2 pr-4">Role</th>
									<th className="py-2 pr-4">Status</th>
									<th className="py-2 pr-4">Joined</th>
									<th className="py-2">Actions</th>
								</tr>
							</thead>
							<tbody>
								{filtered.map((u) => (
									<tr
										key={`${u.role}-${u.id}`} // ids repeat across tables so role goes in the key
										className="border-b border-border last:border-0"
									>
										<td className="py-3 pr-4 font-medium">{u.name}</td>
										<td className="py-3 pr-4">{u.email}</td>
										<td className="py-3 pr-4">
											{/* plain text now, role is decided by which table the account is in */}
											<span className="capitalize">{u.role}</span>
											{u.role === "vendor" && u.approvalStatus && (
												<span className="ml-2 text-xs text-muted-foreground">
													({u.approvalStatus})
												</span>
											)}
										</td>
										<td className="py-3 pr-4">
											<span
												className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
													u.status === "active"
														? "bg-emerald-100 text-emerald-800"
														: "bg-red-100 text-red-800"
												}`}
											>
												{u.status}
											</span>
										</td>
										<td className="py-3 pr-4">
											{new Date(u.createdAt).toLocaleDateString()}
										</td>
										<td className="py-3">
											{/* admins can't be suspended from here */}
											{u.role !== "admin" && (
												<Button
													type="button"
													variant="outline"
													size="sm"
													className="rounded-full"
													disabled={statusMutation.isPending}
													onClick={() =>
														statusMutation.mutate({
															role: u.role,
															id: u.id,
															status:
																u.status === "active" ? "suspended" : "active",
														})
													}
												>
													{u.status === "active" ? "Suspend" : "Reactivate"}
												</Button>
											)}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
			</section>
		</main>
	);
}
