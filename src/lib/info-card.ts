export const INFO_FIELDS = [
  { key: "keyLocation", label: "Spare key" },
  { key: "medications", label: "Medicines" },
  { key: "pets", label: "Pets" },
  { key: "notes", label: "Other notes" },
] as const;
export type InfoCard = Partial<Record<(typeof INFO_FIELDS)[number]["key"], string>>;
export const INFO_MAX = 300;

/** Keep only known fields, plain text, trimmed and capped. Returns null when empty. */
export function sanitizeInfoCard(raw: unknown): InfoCard | null {
  if (!raw || typeof raw !== "object") return null;
  const out: InfoCard = {};
  for (const { key } of INFO_FIELDS) {
    const v = (raw as Record<string, unknown>)[key];
    if (typeof v !== "string") continue;
    const clean = v.replace(/[\u0000-\u0009\u000B-\u001F<>]/g, "").trim().slice(0, INFO_MAX);
    if (clean) out[key] = clean;
  }
  return Object.keys(out).length ? out : null;
}

/** Lines shown to the contact. Only for missed-check-in alerts with recorded consent. */
export function infoCardLines(card: unknown, type: "test" | "missed", consentAt: string | null): { label: string; value: string }[] {
  if (type !== "missed" || !consentAt) return [];
  const c = sanitizeInfoCard(card);
  if (!c) return [];
  return INFO_FIELDS.filter((f) => c[f.key]).map((f) => ({ label: f.label, value: c[f.key]! }));
}
