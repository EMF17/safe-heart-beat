export interface ContactProtection {
  email: string;
  confirmed: boolean;
  bounced: boolean;
  blocked: boolean;
  optedOut?: boolean;
  pausedUntil?: string | null;
  requestSentAt: string | null;
  resendAt: string | null;
}

export function latestContactEmailBounced(receipts: { status: string; created_at: string }[]): boolean {
  const latest = receipts.filter(r => r.status === "bounced" || r.status === "delivered")
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))[0];
  return latest?.status === "bounced";
}

export const CONFIRMATION_RECIPIENT_GAP_MS = 24 * 3600_000;
export function confirmationResendAt(sentAt: string | null): string | null {
  return sentAt ? new Date(Date.parse(sentAt) + CONFIRMATION_RECIPIENT_GAP_MS).toISOString() : null;
}
export type ProtectionState = "protected" | "awaiting" | "opted_out" | "bounced" | "paused";
/** Derived only from the server record; the most urgent problem wins. */
export function protectionState(p: { confirmed: boolean; bounced: boolean; blocked: boolean; optedOut?: boolean; pausedUntil?: string | null }, now: number): ProtectionState {
  if (p.optedOut || p.blocked) return "opted_out";
  if (p.bounced) return "bounced";
  if (!p.confirmed) return "awaiting";
  if (p.pausedUntil && Date.parse(p.pausedUntil) > now) return "paused";
  return "protected";
}

const DAY = 86400_000;
/** Confirmation reminders: one at 24 hours and one at 3 days after the first request, then stop. */
export function confirmationReminderDue(requestTimes: string[], now: number): boolean {
  const times = requestTimes.map(Date.parse).filter(Number.isFinite).sort((a, b) => a - b);
  const first = times[0];
  if (first === undefined) return false;
  if (times.length === 1) return now - first >= DAY;
  if (times.length === 2) return now - first >= 3 * DAY;
  return false;
}
