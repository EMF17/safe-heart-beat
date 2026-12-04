/** Client-safe rules for the contact "Stop alerts about me" flow. */
export const STOP_TOKEN_BYTES = 32; // 256 bits

export function isContactOptedOut(a: { contact_email?: string | null; contact_opted_out_email?: string | null }): boolean {
  const current = (a.contact_email ?? "").trim().toLowerCase();
  return !!current && !!a.contact_opted_out_email && a.contact_opted_out_email === current;
}

/** The owner is told once per opt-out; a later opt-out (after a re-add) notifies again. */
export function shouldNotifyOwner(optedOutAt: string | null, notifiedAt: string | null): boolean {
  if (!optedOutAt) return false;
  return !notifiedAt || Date.parse(notifiedAt) < Date.parse(optedOutAt);
}

export const STOP_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;
