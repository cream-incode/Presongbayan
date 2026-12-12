import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, ClipboardList, RefreshCw, Search } from "lucide-react";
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
  fetchAdminActivityLog,
  type AdminActivityRecord,
} from "@/services/adminManagement";

const PAGE_SIZE = 10;

function formatDateTime(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not available"
    : new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
}

function actionVariant(action: string) {
  const value = action.toLowerCase();
  if (value.includes("delete") || value.includes("suspend")) {
    return "destructive" as const;
  }
  if (value.includes("approve") || value.includes("verify")) {
    return "default" as const;
  }
  return "secondary" as const;
}

export default function ActivityLogPage() {
  const query = useQuery({
    queryKey: ["admin", "activity-log"],
    queryFn: fetchAdminActivityLog,
    retry: false,
  });

  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);
  const [selectedRecord, setSelectedRecord] =
    useState<AdminActivityRecord | null>(null);

  const records = query.data ?? [];

  const filteredRecords = useMemo(() => {
    const term = search.trim().toLowerCase();

    return records.filter((record) => {
      const searchable = [
        record.actorName,
        record.actorEmail ?? "",
        record.action,
        record.targetName ?? "",
        record.targetId ?? "",
        record.description ?? "",
      ].join(" ").toLowerCase();

      const date = new Date(record.createdAt);
      const validDate = !Number.isNaN(date.getTime());

      const matchesSearch = !term || searchable.includes(term);
      const matchesAction =
        actionFilter === "all" ||
        record.action.toLowerCase().includes(actionFilter);

      const matchesFrom =
        !fromDate ||
        (validDate && date >= new Date(`${fromDate}T00:00:00`));

      const matchesTo =
        !toDate ||
        (validDate && date <= new Date(`${toDate}T23:59:59.999`));

      return matchesSearch && matchesAction && matchesFrom && matchesTo;
    });
  }, [records, search, actionFilter, fromDate, toDate]);

  const pageCount = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageRecords = filteredRecords.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  function clearFilters() {
    setSearch("");
    setActionFilter("all");
    setFromDate("");
    setToDate("");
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
            Activity log
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Review server-recorded administrative actions for accountability and traceability.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-border bg-white px-4 py-3">
          <ClipboardList className="h-5 w-5 text-emerald-700" />
          <div>
            <p className="text-xs text-muted-foreground">Records returned</p>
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
              <h2 className="font-semibold">Administrative events</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Search and review audit events returned by the server.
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

          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="relative sm:col-span-2 xl:col-span-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search events"
                aria-label="Search activity records"
                className="pl-9"
              />
            </div>

            <Select
              value={actionFilter}
              onValueChange={(value) => {
                setActionFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger aria-label="Filter by action">
                <SelectValue placeholder="All actions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All actions</SelectItem>
                <SelectItem value="login">Login</SelectItem>
                <SelectItem value="approve">Approvals</SelectItem>
                <SelectItem value="reject">Rejections</SelectItem>
                <SelectItem value="update">Updates</SelectItem>
                <SelectItem value="delete">Deletions</SelectItem>
                <SelectItem value="suspend">Suspensions</SelectItem>
              </SelectContent>
            </Select>

            <label className="flex items-center gap-2 rounded-md border border-input px-3">
              <CalendarDays className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="sr-only">From date</span>
              <Input
                type="date"
                value={fromDate}
                onChange={(event) => {
                  const nextFromDate = event.target.value;
                  setFromDate(nextFromDate);
                  if (toDate && nextFromDate > toDate) setToDate("");
                  setPage(1);
                }}
                aria-label="From date"
                className="border-0 px-0 shadow-none focus-visible:ring-0"
              />
            </label>

            <label className="flex items-center gap-2 rounded-md border border-input px-3">
              <CalendarDays className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="sr-only">To date</span>
              <Input
                type="date"
                value={toDate}
                min={fromDate || undefined}
                onChange={(event) => {
                  setToDate(event.target.value);
                  setPage(1);
                }}
                aria-label="To date"
                className="border-0 px-0 shadow-none focus-visible:ring-0"
              />
            </label>
          </div>

          {(search || actionFilter !== "all" || fromDate || toDate) && (
            <div className="mt-3 flex justify-end">
              <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            </div>
          )}
        </div>

        {query.isPending ? (
          <div
            className="flex items-center gap-3 p-8 text-sm text-muted-foreground"
            aria-live="polite"
          >
            <RefreshCw className="h-4 w-4 animate-spin" />
            Loading audit records...
          </div>
        ) : query.isError ? (
          <div className="m-5 rounded-xl border border-amber-200 bg-amber-50 p-5">
            <div className="flex items-start gap-3">
              <ClipboardList className="mt-0.5 h-5 w-5 shrink-0 text-amber-800" />
              <div>
                <h3 className="font-semibold text-amber-950">
                  Audit service is not connected
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-amber-900">
                  {query.error instanceof Error
                    ? query.error.message
                    : "Audit records are currently unavailable."}
                </p>
                <p className="mt-2 text-xs text-amber-900">
                  Only events recorded and returned by the server will appear here.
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
        ) : filteredRecords.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <ClipboardList className="h-5 w-5 text-muted-foreground" />
            </div>
            <h3 className="mt-4 font-semibold">
              {records.length === 0 ? "No audit records available" : "No matching events"}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {records.length === 0
                ? "Server-recorded events will appear here when the audit service is connected."
                : "Try changing your search or filters."}
            </p>
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Administrator</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead className="hidden md:table-cell">Date and time</TableHead>
                  <TableHead className="text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell>
                      <p className="font-medium">{record.actorName}</p>
                      {record.actorEmail && (
                        <p className="text-xs text-muted-foreground">
                          {record.actorEmail}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge className="" variant={actionVariant(record.action)}>
                        {record.action}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <p className="max-w-48 truncate text-sm">
                        {record.targetName || record.targetId || "Not available"}
                      </p>
                    </TableCell>
                    <TableCell className="hidden text-sm text-muted-foreground md:table-cell">
                      {formatDateTime(record.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedRecord(record)}
                      >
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
                {Math.min(currentPage * PAGE_SIZE, filteredRecords.length)} of{" "}
                {filteredRecords.length} events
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

      <Dialog
        open={selectedRecord !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedRecord(null);
        }}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Activity details</DialogTitle>
            <DialogDescription>
              Information returned by the server audit log.
            </DialogDescription>
          </DialogHeader>

          {selectedRecord && (
            <div className="space-y-4">
              <div>
                <Badge className="" variant={actionVariant(selectedRecord.action)}>
                  {selectedRecord.action}
                </Badge>
                <p className="mt-3 font-semibold">{selectedRecord.actorName}</p>
                {selectedRecord.actorEmail && (
                  <p className="text-sm text-muted-foreground">
                    {selectedRecord.actorEmail}
                  </p>
                )}
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-xs text-muted-foreground">Target</p>
                <p className="mt-1 font-medium">
                  {selectedRecord.targetName || "Not specified"}
                </p>
                {selectedRecord.targetId && (
                  <p className="mt-1 break-all text-xs text-muted-foreground">
                    ID: {selectedRecord.targetId}
                  </p>
                )}
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-xs text-muted-foreground">Date and time</p>
                <p className="mt-1 font-medium">
                  {formatDateTime(selectedRecord.createdAt)}
                </p>
              </div>
              {selectedRecord.description && (
                <div>
                  <p className="text-xs text-muted-foreground">Description</p>
                  <p className="mt-1 text-sm leading-relaxed">
                    {selectedRecord.description}
                  </p>
                </div>
              )}
              <p className="break-all text-xs text-muted-foreground">
                Record ID: {selectedRecord.id}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
