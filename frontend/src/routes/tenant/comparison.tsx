import { createFileRoute } from "@tanstack/react-router";
import { TenantComparisonPage } from "@/components/tenant/TenantComparisonPage";

export const Route = createFileRoute("/tenant/comparison")({
  head: () => ({
    meta: [
      { title: "Property Comparison — Thikana" },
      {
        name: "description",
        content: "Compare up to 3 academic rental properties side-by-side across 14 spec fields.",
      },
      {
        name: "robots",
        content: "noindex, nofollow",
      },
    ],
  }),
  component: TenantComparisonPage,
});
