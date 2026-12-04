import { createFileRoute } from "@tanstack/react-router";
import { TenantVisitsPage } from "@/components/tenant/TenantVisitsPage";

export const Route = createFileRoute("/tenant/visits")({
  head: () => ({
    meta: [
      { title: "My Visits — Thikana" },
      {
        name: "description",
        content: "Track and manage your scheduled property visits and approvals.",
      },
      {
        name: "robots",
        content: "noindex, nofollow",
      },
    ],
  }),
  component: TenantVisitsPage,
});
