import { useQuery } from "@tanstack/react-query";
import { ClipboardList, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fetchAdminActivityLog } from "@/services/adminManagement";

export default function ActivityLogPage() {
  const query = useQuery({
    queryKey: ["admin", "activity-log"],
    queryFn: fetchAdminActivityLog,
    retry: false,
  });

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">Administration</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Activity log</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Review administrative actions recorded by the server for accountability and traceability.
      </p>

      <section className="mt-8 rounded-2xl border border-border bg-white p-6">
        <div className="flex items-start gap-3">
          <ClipboardList className="mt-1 h-5 w-5 shrink-0 text-emerald-700" />
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold">Audit records are not connected</h2>
            {query.isPending ? (
              <p className="mt-2 text-sm text-muted-foreground">Checking the audit log service…</p>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {query.error instanceof Error
                  ? query.error.message
                  : "Audit records are unavailable until the backend integration is connected."}
              </p>
            )}
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              This page will display server-recorded events only. The frontend does not create
              or fabricate audit entries.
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
