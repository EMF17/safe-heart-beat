import { sanitizeInfoCard } from "./info-card";

export async function readInfoCard(accountId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("pulse_accounts").select("info_card, info_card_consent_at").eq("id", accountId).single();
  if (error) throw new Error("lookup failed");
  return { card: sanitizeInfoCard(data.info_card) ?? {}, consentAt: data.info_card_consent_at };
}

export async function saveInfoCard(accountId: string, raw: unknown, consent: boolean) {
  const card = sanitizeInfoCard(raw);
  if (card && !consent) return { error: "Tick the box to agree before saving." };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("pulse_accounts")
    .update({ info_card: card, info_card_consent_at: card ? new Date().toISOString() : null }).eq("id", accountId);
  if (error) throw new Error("save failed");
  return { status: card ? "saved" : "cleared" };
}
