import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

export const Route = createFileRoute("/api/public/cron/contact-reminders")({
  server: { handlers: {
    POST: async ({ request }) => {
      const authFailure = await authenticateCronRequest(request);
      if (authFailure) return authFailure;
      const { sendConfirmationReminders } = await import("@/lib/contact-reminders.server");
      return Response.json(await sendConfirmationReminders());
    },
  } },
});
