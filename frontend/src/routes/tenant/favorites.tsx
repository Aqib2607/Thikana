import { createFileRoute } from "@tanstack/react-router";
import { TenantFavoritesPage } from "@/components/tenant/TenantFavoritesPage";

export const Route = createFileRoute("/tenant/favorites")({
  head: () => ({
    meta: [
      { title: "Saved Properties — Thikana" },
      {
        name: "description",
        content: "View and manage your saved and favorited academic rental properties.",
      },
      {
        name: "robots",
        content: "noindex, nofollow",
      },
    ],
  }),
  component: TenantFavoritesPage,
});
