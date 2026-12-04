import { createFileRoute } from "@tanstack/react-router";
import { TenantMessagesPage } from "@/components/tenant/TenantMessagesPage";

export const Route = createFileRoute("/tenant/messages")({
  head: () => ({
    meta: [
      { title: "Messages — Thikana" },
      {
        name: "description",
        content: "Internal messaging with landlords following approved contact requests.",
      },
      {
        name: "robots",
        content: "noindex, nofollow",
      },
    ],
  }),
  component: TenantMessagesPage,
});
