import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { getSiteSettings } from "@/lib/portal-fns";

export const Route = createFileRoute("/_site")({
  // Company details (email, phone, address) saved in the dashboard's Settings.
  // Loaded on the server so pages never flash the placeholder details.
  loader: () => getSiteSettings().catch(() => null),
  staleTime: 60_000,
  component: SiteLayout,
});
