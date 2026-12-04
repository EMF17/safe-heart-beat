import { createHash, randomBytes } from "crypto";
import { safeContactName } from "@/lib/contact-name";
import { STOP_TOKEN_BYTES, STOP_TOKEN_PATTERN, shouldNotifyOwner } from "@/lib/stop-alerts";

const OWNER_EMAIL = "pulse.safety.fin@gmail.com";
const FROM = "Pulse Safety <alerts@pulse-checkin.app>";
const norm = (e: string) => e.trim().toLowerCase();
const hash = (t: string) => createHash("sha256").update(`stop:${t}`).digest("base64url");
const esc = (v: string) => v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);

/** New 256-bit token per email; only its hash is stored, bound to one record + one address. */
export async function stopAlertsUrl(accountId: string, email: string): Promise<string> {
  const token = randomBytes(STOP_TOKEN_BYTES).toString("base64url");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("pulse_stop_tokens")
    .insert({ token_hash: hash(token), account_id: accountId, email_lower: norm(email).slice(0, 320) });
  if (error) throw new Error("Could not create stop-alerts link");
  return `https://pulse-checkin.app/stop-alerts?t=${token}`;
}

async function resolve(token: string) {
  if (!STOP_TOKEN_PATTERN.test(token)) return null;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin.from("pulse_stop_tokens")
    .select("account_id, email_lower").eq("token_hash", hash(token)).maybeSingle();
  if (!data) return null;
  const { data: a } = await supabaseAdmin.from("pulse_accounts")
    .select("id, user_name, contact_email").eq("id", data.account_id).maybeSingle();
  return { accountId: data.account_id, email: data.email_lower, name: a ? safeContactName(a.user_name) : "Your contact", account: a };
}

/** Read-only lookup for the confirmation page (GET never changes data). */
export async function readStopToken(token: string) {
  const r = await resolve(token);
  return r ? { valid: true as const, name: r.name === "Your contact" ? "this person" : r.name } : { valid: false as const };
}

async function send(to: string, subject: string, text: string, html: string, idem: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": idem },
    body: JSON.stringify({ from: FROM, to: [to], subject, text, html }),
  });
  if (!res.ok) console.error(`Stop-alerts email failed [${res.status}]: ${await res.text()}`);
  return res.ok;
}

async function optOutRecord(accountId: string, email: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const now = new Date().toISOString();
  const { error } = await supabaseAdmin.from("pulse_accounts")
    .update({ contact_opted_out_email: email, contact_opted_out_at: now }).eq("id", accountId).ilike("contact_email", email.replace(/[\\%_]/g, (c) => `\\${c}`));
  if (error) throw new Error("Could not save your choice. Please try again.");
  await notifyOwnerOfOptOut(accountId);
}

/** Tells the person who listed the contact, once per opt-out, if they confirmed their own email. */
export async function notifyOwnerOfOptOut(accountId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: a } = await supabaseAdmin.from("pulse_accounts")
    .select("owner_email, owner_confirmed_email, contact_name, contact_opted_out_at, contact_optout_notified_at").eq("id", accountId).maybeSingle();
  if (!a || !shouldNotifyOwner(a.contact_opted_out_at, a.contact_optout_notified_at)) return;
  if (!a.owner_email || !a.owner_confirmed_email || norm(a.owner_email) !== norm(a.owner_confirmed_email)) return;
  const { isSuppressed } = await import("@/lib/email-suppression.server");
  if (await isSuppressed(a.owner_email)) return;
  let claim = supabaseAdmin.from("pulse_accounts").update({ contact_optout_notified_at: new Date().toISOString() }).eq("id", accountId);
  claim = a.contact_optout_notified_at ? claim.eq("contact_optout_notified_at", a.contact_optout_notified_at) : claim.is("contact_optout_notified_at", null);
  const { data: won } = await claim.select("id");
  if (!won?.length) return;
  const who = safeContactName(a.contact_name);
  const contact = who === "Your contact" ? "Your safety contact" : who;
  await send(a.owner_email, `${contact} stopped Pulse alerts about you`,
    `${contact} chose to stop receiving Pulse alerts about you.\n\nYou are not protected right now: if you miss check-ins, nobody will be emailed.\n\nOpen Pulse and add another contact: https://pulse-checkin.app/emergency-contact`,
    `<div style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;font-size:15px;line-height:1.55;max-width:560px"><h2 style="font-size:18px">${esc(contact)} stopped Pulse alerts about you</h2><p><strong>You are not protected right now.</strong> If you miss check-ins, nobody will be emailed.</p><p style="margin:24px 0"><a href="https://pulse-checkin.app/emergency-contact" style="background:#1f4d3a;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none">Add another contact</a></p></div>`,
    `optout-${accountId}-${a.contact_opted_out_at}`);
}

export type StopAction = "record" | "never" | "report";
export async function performStopAction(token: string, action: StopAction, details: string) {
  const r = await resolve(token);
  if (!r) return { ok: false as const, error: "This link is not valid." };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  if (action === "never") {
    const { suppress } = await import("@/lib/email-suppression.server");
    await suppress(r.email, "stop-alerts");
  }
  if (action === "report") {
    const { data: allowed } = await supabaseAdmin.rpc("pulse_rate_hit", { _bucket: `misuse:${hash(token)}`, _limit: 1, _window_seconds: 86400 });
    if (allowed === true) {
      const { error } = await supabaseAdmin.from("pulse_misuse_reports")
        .insert({ account_id: r.accountId, reporter_email: r.email, details: details.slice(0, 1000) });
      if (error) return { ok: false as const, error: "Could not save your report. Please try again." };
      await send(OWNER_EMAIL, "Pulse misuse report",
        `A contact reported misuse.\nRecord: ${r.accountId}\nReporter: ${r.email}\n\n${details.slice(0, 1000) || "(no details)"}`,
        `<p>A contact reported misuse.</p><p>Record: ${esc(r.accountId)}<br>Reporter: ${esc(r.email)}</p><p>${esc(details.slice(0, 1000) || "(no details)")}</p>`,
        `misuse-${hash(token)}`);
    }
  }
  // Every action also stops alerts about this record to this address.
  if (r.account && norm(r.account.contact_email) === r.email) await optOutRecord(r.accountId, r.email);
  await supabaseAdmin.from("pulse_stop_tokens").update({ used_at: new Date().toISOString() }).eq("token_hash", hash(token));
  return { ok: true as const };
}

/** Tells a self-confirmed owner that their current contact's email bounced (one email per bounced message). */
export async function notifyOwnerOfBounce(messageId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [req, del] = await Promise.all([
    supabaseAdmin.from("pulse_contact_requests").select("account_id, recipient_email").eq("provider_message_id", messageId).limit(1),
    supabaseAdmin.from("pulse_alert_deliveries").select("account_id, recipient_email").eq("provider_message_id", messageId).limit(1),
  ]);
  const hit = req.data?.[0] ?? del.data?.[0];
  if (!hit?.recipient_email) return;
  const { data: a } = await supabaseAdmin.from("pulse_accounts")
    .select("owner_email, owner_confirmed_email, contact_email, contact_name").eq("id", hit.account_id).maybeSingle();
  if (!a || norm(a.contact_email) !== norm(hit.recipient_email)) return;
  if (!a.owner_email || !a.owner_confirmed_email || norm(a.owner_email) !== norm(a.owner_confirmed_email)) return;
  const { isSuppressed } = await import("@/lib/email-suppression.server");
  if (await isSuppressed(a.owner_email)) return;
  const who = safeContactName(a.contact_name);
  const contact = who === "Your contact" ? "your safety contact" : who;
  await send(a.owner_email, `Pulse couldn't reach ${contact}`,
    `An email to ${contact} bounced, so Pulse can't alert them right now.\n\nPlease check their email address or add another contact: https://pulse-checkin.app/emergency-contact`,
    `<div style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;font-size:15px;line-height:1.55;max-width:560px"><h2 style="font-size:18px">Pulse couldn't reach ${esc(contact)}</h2><p>An email to them bounced, so <strong>Pulse can't alert them right now.</strong></p><p style="margin:24px 0"><a href="https://pulse-checkin.app/emergency-contact" style="background:#1f4d3a;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none">Fix contact email</a></p></div>`,
    `bounce-${messageId}`);
}
