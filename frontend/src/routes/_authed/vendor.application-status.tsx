import { createFileRoute } from "@tanstack/react-router";
import ApplicationStatusPage from "@/features/vendor/ApplicationStatusPage";

export const Route = createFileRoute("/_authed/vendor/application-status")({
  component: ApplicationStatusPage,
});
