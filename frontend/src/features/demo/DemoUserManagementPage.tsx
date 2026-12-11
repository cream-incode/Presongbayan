import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Search, ShieldAlert, Users } from "lucide-react";
import type { DemoRole } from "@/features/demo/demoStore";
import { useDemoStore } from "@/features/demo/demoStore";

type RoleFilter = DemoRole | "all";
type StatusFilter = "all" | "active" | "suspended";

const roleLabels: Record<DemoRole, string> = {
  customer: "Customer",
  vendor: "Vendor",
  admin: "Administrator",
};

export default function DemoUserManagementPage() {
  const { data, selectedDemoUser, updateUser } = useDemoStore();
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedUserId, setSelectedUserId] = useState("demo-user-001");

  const filteredUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return data.users.filter((user) => {
      const matchesQuery =
        !normalizedQuery ||
        user.name.toLowerCase().includes(normalizedQuery) ||
        user.email.toLowerCase().includes(normalizedQuery);

      const matchesRole =
        roleFilter === "all" || user.role === roleFilter;

      const matchesStatus =
        statusFilter === "all" || user.status === statusFilter;

      return matchesQuery && matchesRole && matchesStatus;
    });
  }, [data.users, query, roleFilter, statusFilter]);

  const selectedUser =
    data.users.find((user) => user.id === selectedUserId) ??
    filteredUsers[0];

  if (selectedDemoUser?.role !== "admin") {
    return (
      <main className="min-h-screen bg-background px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-6 w-6 text-amber-600" />
            <h1 className="font-heading text-xl font-bold text-foreground">
              Administrator preview required
            </h1>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Select the fictional Demo Administrator identity in the demo
            workspace to access sample account management.
          </p>
          <Link
            to="/demo"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to demo workspace
          </Link>
        </div>
      </main>
    );
  }

  const isManagingOwnAccount = selectedUser?.id === selectedDemoUser.id;

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/demo"
            className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to demo workspace
          </Link>
          <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-800">
            Demo mode · Local sample records
          </span>
        </div>

        <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
              <Users className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
                Admin preview
              </p>
              <h1 className="mt-1 font-heading text-2xl font-bold text-foreground">
                User management
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Inspect fictional accounts and update their demo role or
                account status. Changes are stored only in this browser.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-secondary/60 p-4">
              <p className="text-xs text-muted-foreground">Sample accounts</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
                {data.users.length}
              </p>
            </div>
            <div className="rounded-xl bg-secondary/60 p-4">
              <p className="text-xs text-muted-foreground">Active accounts</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
                {data.users.filter((user) => user.status === "active").length}
              </p>
            </div>
            <div className="rounded-xl bg-secondary/60 p-4">
              <p className="text-xs text-muted-foreground">Suspended accounts</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
                {data.users.filter((user) => user.status === "suspended").length}
              </p>
            </div>
          </div>
        </section>

        <section className="mt-6 grid items-start gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-2xl border border-border bg-card p-5">
            <div>
              <h2 className="font-heading text-lg font-bold text-foreground">
                Account records
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {filteredUsers.length} of {data.users.length} sample accounts
              </p>
            </div>

            <div className="mt-4">
              <label htmlFor="demo-user-search" className="sr-only">
                Search accounts
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-border px-3">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input
                  id="demo-user-search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search name or email"
                  className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <label className="text-xs font-medium text-muted-foreground">
                Role
                <select
                  value={roleFilter}
                  onChange={(event) =>
                    setRoleFilter(event.target.value as RoleFilter)
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-2 text-sm text-foreground"
                >
                  <option value="all">All roles</option>
                  <option value="customer">Customer</option>
                  <option value="vendor">Vendor</option>
                  <option value="admin">Administrator</option>
                </select>
              </label>
              <label className="text-xs font-medium text-muted-foreground">
                Account status
                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value as StatusFilter)
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-2 text-sm text-foreground"
                >
                  <option value="all">All statuses</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
              </label>
            </div>

            <div className="mt-4 space-y-2">
              {filteredUsers.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-6 text-center">
                  <p className="text-sm font-semibold text-foreground">
                    No matching accounts
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Try another search term or filter.
                  </p>
                </div>
              ) : (
                filteredUsers.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => setSelectedUserId(user.id)}
                    className={`w-full rounded-xl border p-3 text-left transition-colors ${
                      selectedUser?.id === user.id
                        ? "border-primary bg-secondary/70"
                        : "border-border hover:border-primary/40"
                    }`}
                  >
                    <span className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-foreground">
                        {user.name}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          user.status === "active"
                            ? "bg-emerald-50 text-emerald-800"
                            : "bg-rose-50 text-rose-800"
                        }`}
                      >
                        {user.status === "active" ? "Active" : "Suspended"}
                      </span>
                    </span>
                    <span className="mt-1 block break-all text-xs text-muted-foreground">
                      {user.email}
                    </span>
                    <span className="mt-2 block text-xs font-medium text-primary">
                      {roleLabels[user.role]}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>

          <aside className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Account details
            </h2>

            {selectedUser ? (
              <>
                <div className="mt-4 border-b border-border pb-4">
                  <p className="font-semibold text-foreground">
                    {selectedUser.name}
                  </p>
                  <p className="mt-1 break-all text-sm text-muted-foreground">
                    {selectedUser.email}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Account ID: {selectedUser.id}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Created:{" "}
                    {new Date(selectedUser.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="mt-4 space-y-4">
                  <label className="block text-xs font-semibold text-muted-foreground">
                    Demo role
                    <select
                      value={selectedUser.role}
                      disabled={isManagingOwnAccount}
                      onChange={(event) =>
                        updateUser(selectedUser.id, {
                          role: event.target.value as DemoRole,
                        })
                      }
                      className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <option value="customer">Customer</option>
                      <option value="vendor">Vendor</option>
                      <option value="admin">Administrator</option>
                    </select>
                  </label>

                  <div>
                    <p className="text-xs font-semibold text-muted-foreground">
                      Account status
                    </p>
                    <p className="mt-2 text-sm font-semibold text-foreground">
                      {selectedUser.status === "active" ? "Active" : "Suspended"}
                    </p>
                    <button
                      type="button"
                      disabled={isManagingOwnAccount}
                      onClick={() =>
                        updateUser(selectedUser.id, {
                          status:
                            selectedUser.status === "active"
                              ? "suspended"
                              : "active",
                        })
                      }
                      className="mt-3 w-full rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {selectedUser.status === "active"
                        ? "Suspend demo account"
                        : "Reactivate demo account"}
                    </button>
                  </div>
                </div>

                {isManagingOwnAccount && (
                  <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                    This is the active Demo Administrator identity. Its role
                    and status are locked to protect access to the preview.
                  </p>
                )}

                <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                  Changes are local demo actions and are recorded in the
                  sample activity log. They do not affect real accounts.
                </p>
              </>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                Select an account to inspect its details.
              </p>
            )}
          </aside>
        </section>

        <footer className="mt-6 border-t border-border py-5 text-xs leading-relaxed text-muted-foreground">
          Fictional sample accounts only. No production users, permissions, or
          authentication settings are changed in this preview.
        </footer>
      </div>
    </main>
  );
}
