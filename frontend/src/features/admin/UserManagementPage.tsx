import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Eye, RefreshCw, Search, ShieldCheck, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  fetchAdminUsers,
  type AdminAccountStatus,
  type AdminUser,
} from "@/services/adminManagement";

const PAGE_SIZE = 10;

function formatDate(value?: string | null) {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

function roleLabel(role: string) {
  const normalized = role.toLowerCase();
  if (normalized === "admin") return "Administrator";
  if (normalized === "vendor") return "Vendor";
  if (normalized === "customer" || normalized === "consumer") return "Customer";
  return role || "Unspecified";
}

function statusVariant(status: AdminAccountStatus) {
  const normalized = status.toLowerCase();
  if (normalized === "active") return "default" as const;
  if (normalized === "suspended") return "destructive" as const;
  return "secondary" as const;
}

export default function UserManagementPage() {
  const query = useQuery({
    queryKey: ["admin", "users"],
    queryFn: fetchAdminUsers,
    retry: false,
  });

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  const users = query.data ?? [];

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        !term ||
        user.fullName.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term) ||
        user.id.toLowerCase().includes(term);

      const role = user.role.toLowerCase();
      const normalizedRole =
        role === "consumer" ? "customer" : role;

      const knownRoles = ["admin", "vendor", "customer"];
      const matchesRole =
        roleFilter === "all" ||
        (roleFilter === "user"
          ? !knownRoles.includes(normalizedRole)
          : normalizedRole === roleFilter);

      const matchesStatus =
        statusFilter === "all" ||
        user.status.toLowerCase() === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageUsers = filteredUsers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  function resetPage() {
    setPage(1);
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
            Administration
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
            User management
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Review registered accounts, account roles, and account status.
            Vendor privileges should follow verified application approval.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-border bg-white px-4 py-3">
          <Users className="h-5 w-5 text-emerald-700" />
          <div>
            <p className="text-xs text-muted-foreground">Accounts returned</p>
            <p className="text-lg font-semibold tabular-nums">
              {query.data?.length ?? "Unavailable"}
            </p>
          </div>
        </div>
      </div>

      <section className="mt-8 overflow-hidden rounded-2xl border border-border bg-white">
        <div className="border-b border-border p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold">Registered accounts</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Search and filter accounts returned by the administrator service.
              </p>
            </div>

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

          <div className="mt-5 grid gap-3 md:grid-cols-[minmax(0,1fr)_180px_180px]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  resetPage();
                }}
                placeholder="Search name, email, or account ID"
                aria-label="Search accounts"
                className="pl-9"
              />
            </div>

            <Select
              value={roleFilter}
              onValueChange={(value) => {
                setRoleFilter(value);
                resetPage();
              }}
            >
              <SelectTrigger aria-label="Filter by role">
                <SelectValue placeholder="All roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All roles</SelectItem>
                <SelectItem value="admin">Administrator</SelectItem>
                <SelectItem value="vendor">Vendor</SelectItem>
                <SelectItem value="customer">Customer</SelectItem>
                <SelectItem value="user">Other users</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value);
                resetPage();
              }}
            >
              <SelectTrigger aria-label="Filter by account status">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {query.isPending ? (
          <div
            className="flex items-center gap-3 p-8 text-sm text-muted-foreground"
            aria-live="polite"
          >
            <RefreshCw className="h-4 w-4 animate-spin" />
            Loading user records...
          </div>
        ) : query.isError ? (
          <div className="m-5 rounded-xl border border-amber-200 bg-amber-50 p-5">
            <div className="flex items-start gap-3">
              <Users className="mt-0.5 h-5 w-5 shrink-0 text-amber-800" />
              <div>
                <h3 className="font-semibold text-amber-950">
                  User service is not connected
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-amber-900">
                  {query.error instanceof Error
                    ? query.error.message
                    : "User records are currently unavailable."}
                </p>
                <p className="mt-2 text-xs text-amber-900">
                  The interface is ready to display authorized server-provided accounts.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-4 rounded-full border-amber-300 bg-white"
                  onClick={() => void query.refetch()}
                  disabled={query.isFetching}
                >
                  <RefreshCw
                    className={`mr-2 h-4 w-4 ${query.isFetching ? "animate-spin" : ""}`}
                  />
                  Retry connection
                </Button>
              </div>
            </div>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <Users className="h-5 w-5 text-muted-foreground" />
            </div>
            <h3 className="mt-4 font-semibold">
              {users.length === 0 ? "No user records available" : "No matching accounts"}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {users.length === 0
                ? "Accounts will appear here when the administrator service is connected."
                : "Try changing your search or filters."}
            </p>
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden md:table-cell">Registered</TableHead>
                  <TableHead className="text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{user.fullName}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className="" variant="outline">{roleLabel(user.role)}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className="" variant={statusVariant(user.status)}>
                        {user.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden text-sm text-muted-foreground md:table-cell">
                      {formatDate(user.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedUser(user)}
                        aria-label={`View ${user.fullName}`}
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className="flex flex-col gap-3 border-t border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {(currentPage - 1) * PAGE_SIZE + 1} to
                {Math.min(currentPage * PAGE_SIZE, filteredUsers.length)} of{" "}
                {filteredUsers.length} accounts
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                >
                  Previous
                </Button>
                <span className="min-w-16 text-center text-sm tabular-nums text-muted-foreground">
                  {currentPage} / {pageCount}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= pageCount}
                  onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </section>

      <div className="mt-5 flex items-start gap-2 rounded-xl border border-border bg-white/70 p-4 text-sm text-muted-foreground">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
        <p>
          Account role changes, suspension, and reactivation are not enabled until
          authenticated administrator operations are provided by the backend.
        </p>
      </div>

      <Dialog
        open={selectedUser !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedUser(null);
        }}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Account details</DialogTitle>
            <DialogDescription>
              Account information returned by the administrator service.
            </DialogDescription>
          </DialogHeader>

          {selectedUser && (
            <div className="space-y-4">
              <div>
                <p className="text-lg font-semibold">{selectedUser.fullName}</p>
                <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-xs text-muted-foreground">Role</p>
                  <p className="mt-1 font-medium">{roleLabel(selectedUser.role)}</p>
                </div>
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-xs text-muted-foreground">Status</p>
                  <p className="mt-1 font-medium">{selectedUser.status}</p>
                </div>
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-xs text-muted-foreground">Registered</p>
                  <p className="mt-1 font-medium">{formatDate(selectedUser.createdAt)}</p>
                </div>
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-xs text-muted-foreground">Last active</p>
                  <p className="mt-1 font-medium">{formatDate(selectedUser.lastActiveAt)}</p>
                </div>
              </div>
              <div className="break-all text-xs text-muted-foreground">
                Account ID: {selectedUser.id}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
