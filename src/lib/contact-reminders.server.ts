import { confirmationReminderDue } from "@/lib/contact-protection";

/** Resends the confirmation request to unconfirmed contacts at 24 hours and 3 days, then stops. */
export async function sendConfirmationReminders(now = Date.now()) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("pulse_accounts")
    .select("id, contact_email, contact_confirmed_email")
    .not("contact_confirm_sent_at", "is", null)
    .gte("contact_confirm_sent_at", new Date(now - 4 * 86400_000).toISOString())
    .lte("contact_confirm_sent_at", new Date(now - 23 * 3600_000).toISOString())
    .limit(200);
  if (error) throw new Error("Could not load reminder candidates");
  const { isContactConfirmed, sendConsentRequest } = await import("@/lib/contact-consent.server");
  let sent = 0;
  for (const a of data ?? []) {
    if (isContactConfirmed(a)) continue;
    const { data: reqs } = await supabaseAdmin.from("pulse_contact_requests").select("created_at")
      .eq("account_id", a.id).eq("recipient_email", a.contact_email.trim().toLowerCase()).limit(5);
    if (!confirmationReminderDue((reqs ?? []).map((r) => r.created_at), now)) continue;
    if ((await sendConsentRequest(a.id)).status === "sent") sent++;
  }
  return { checked: data?.length ?? 0, sent };
}
