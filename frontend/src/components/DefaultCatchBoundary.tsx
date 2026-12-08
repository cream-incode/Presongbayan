import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

/** React Router-compatible error fallback retained for the imported page modules. */
export function DefaultCatchBoundary({ error }) {
  const navigate = useNavigate();
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 py-24">
      <div role="alert" className="rounded-xl border border-border bg-card p-6 text-center">
        <h1 className="text-xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {error?.message || "The page could not be displayed."}
        </p>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => window.location.reload()}>Try again</Button>
        <Button asChild><Link to="/">Home</Link></Button>
        <Button variant="outline" onClick={() => navigate(-1)}>Go back</Button>
      </div>
    </div>
  );
}
