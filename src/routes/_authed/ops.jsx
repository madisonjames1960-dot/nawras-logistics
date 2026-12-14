import { createFileRoute } from "@tanstack/react-router";
import { OpsShell } from "@/components/ops/OpsShell";

export const Route = createFileRoute("/_authed/ops")({
  component: OpsShell,
});