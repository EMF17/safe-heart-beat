import { useEffect, useState } from "react";
import { IdCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { INFO_FIELDS, INFO_MAX, type InfoCard } from "@/lib/info-card";

const HINTS: Record<string, string> = {
  keyLocation: "e.g. Neighbour in 4B has a spare key",
  medications: "e.g. Insulin in the fridge",
  pets: "e.g. Cat, Mochi, needs feeding twice a day",
  notes: "e.g. Building manager: 2345 6789",
};

/** Optional details for the contact, included only in a real missed-check-in alert. */
export function InfoCardEditor() {
  const [card, setCard] = useState<InfoCard>({});
  const [consent, setConsent] = useState(false);
  const [saved, setSaved] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const call = async (body: object) => {
    const token = localStorage.getItem("pulse:syncToken");
    if (!token) return null;
    const r = await fetch("/api/info-card", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, ...body }) });
    return r.ok ? r.json() : null;
  };
  useEffect(() => {
    void call({ action: "status" }).then((d: { card: InfoCard; consentAt: string | null } | null) => {
      if (d) { setCard(d.card); setConsent(!!d.consentAt); setSaved(!!d.consentAt); }
    });
  }, []);

  async function save(next: InfoCard) {
    setBusy(true); setMsg(null);
    try {
      const d = (await call({ action: "save", card: next, consent })) as { status?: string; error?: string } | null;
      if (!d) setMsg("Save your safety contact first, then try again.");
      else if (d.status === "saved") { setSaved(true); setMsg("Saved. Your contact sees this only if you miss two check-ins."); }
      else if (d.status === "cleared") { setCard({}); setSaved(false); setConsent(false); setMsg("Info card removed."); }
      else setMsg(d.error ?? "Could not save.");
    } catch { setMsg("Could not save. Check your connection."); }
    finally { setBusy(false); }
  }

  return (
    <section aria-labelledby="info-card-title" className="space-y-3">
      <h2 id="info-card-title" className="flex items-center gap-2 font-display text-xl font-semibold"><IdCard className="size-5 text-primary" />Info for your contact</h2>
      <p className="text-sm leading-relaxed text-muted-foreground">Optional. Anything here is added to the alert email only if you miss two check-ins, so your contact knows how to help. Test alerts never include it.</p>
      {INFO_FIELDS.map((f) => (
        <label key={f.key} className="block">
          <span className="mb-1 block text-sm font-medium">{f.label}</span>
          <Textarea rows={2} maxLength={INFO_MAX} placeholder={HINTS[f.key]} value={card[f.key] ?? ""}
            onChange={(e) => setCard({ ...card, [f.key]: e.target.value })} />
        </label>
      ))}
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" className="mt-1" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>I agree that Pulse stores these details, which may include health information, and emails them to my confirmed contact if I miss two check-ins. I can remove them at any time.</span>
      </label>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => save(card)} disabled={busy || !consent}>Save info card</Button>
        {saved && <Button variant="outline" onClick={() => save({})} disabled={busy}>Remove</Button>}
      </div>
      {msg && <p role="status" className="text-sm text-muted-foreground">{msg}</p>}
    </section>
  );
}
