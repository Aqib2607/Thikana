import { createFileRoute } from "@tanstack/react-router";
import { TenantDashboard } from "@/components/tenant/TenantDashboard";

export const Route = createFileRoute("/tenant/dashboard")({
  head: () => ({
    meta: [
      { title: "Tenant Dashboard — Thikana" },
      {
        name: "description",
        content: "Manage your rental preferences, saved homes, and landlord communications.",
      },
      {
        name: "robots",
        content: "noindex, nofollow",
      },
    ],
  }),
  component: TenantDashboard,
});
