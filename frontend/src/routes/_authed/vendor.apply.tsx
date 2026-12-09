import { createFileRoute } from "@tanstack/react-router";
import VendorApplyPage from "@/features/vendor/VendorApplyPage";

export const Route = createFileRoute("/_authed/vendor/apply")({
  component: VendorApplyPage,
});
