import { useQuery } from "@tanstack/react-query";
import { RefreshCw, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fetchAdminUsers } from "@/services/adminManagement";

export default function UserManagementPage() {
  const query = useQuery({
    queryKey: ["admin", "users"],
    queryFn: fetchAdminUsers,
    retry: false,
  });

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">Administration</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">User management</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Review account roles and account status. Vendor privileges should only follow a verified
        application decision.
      </p>

      <section className="mt-8 rounded-2xl border border-border bg-white p-6">
        <div className="flex items-start gap-3">
          <Users className="mt-1 h-5 w-5 shrink-0 text-emerald-700" />
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold">User records are not connected</h2>
            {query.isPending ? (
              <p className="mt-2 text-sm text-muted-foreground">Checking the user service…</p>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {query.error instanceof Error
                  ? query.error.message
                  : "User records are unavailable until the backend integration is connected."}
              </p>
            )}
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              No sample accounts are shown. Role changes, suspension, and reactivation require
              authenticated backend authorization and are not enabled here.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-5 rounded-full"
              onClick={() => void query.refetch()}
              disabled={query.isFetching}
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${query.isFetching ? "animate-spin" : ""}`} />
              Retry connection
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
