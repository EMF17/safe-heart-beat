import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { AlertTriangle, Clock, LoaderCircle, Mail, MailX, PauseCircle, ShieldCheck, UserX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { protectionState, type ContactProtection, type ProtectionState } from "@/lib/contact-protection";

export function ContactProtectionNotice({ token, email, name }: { token: string | null; email: string; name: string }) {
  const [snapshot, setSnapshot] = useState<{ token: string; data: ContactProtection } | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const [now, setNow] = useState(0);
  const [savedToken, setSavedToken] = useState<string | null>(null);
  const activeToken = token ?? savedToken;
  const normalizedEmail = email.trim().toLowerCase();
  const status = snapshot?.token === activeToken && snapshot.data.email === normalizedEmail ? snapshot.data : null;

  useEffect(() => {
    const refreshToken = () => setSavedToken(localStorage.getItem("pulse:syncToken"));
    refreshToken();
    const timer = window.setInterval(refreshToken, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setUnavailable(false);
    async function refresh() {
      setNow(Date.now());
      if (!activeToken) return;
      try {
        const response = await fetch("/api/contact-confirm", {
          method: "POST", signal: controller.signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: activeToken, action: "status" }),
        });
        if (!response.ok) throw new Error("Unavailable");
        const data = await response.json() as ContactProtection;
        if (active) { setSnapshot({ token: activeToken, data }); setUnavailable(false); }
      } catch { if (active) setUnavailable(true); }
    }
    void refresh();
    const timer = window.setInterval(() => void refresh(), 30_000);
    window.addEventListener("focus", refresh); window.addEventListener("online", refresh);
    return () => { active = false; controller.abort(); window.clearInterval(timer); window.removeEventListener("focus", refresh); window.removeEventListener("online", refresh); };
  }, [activeToken, normalizedEmail, revision]);

  useEffect(() => { setMessage(null); }, [activeToken, normalizedEmail]);

  async function sendConfirmation() {
    if (!activeToken || busy) return;
    setBusy(true); setMessage(null);
    try {
      const response = await fetch("/api/contact-confirm", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: activeToken, action: "send" }),
      });
      const result = await response.json() as { status?: string; error?: string };
      setRevision(value => value + 1);
      setMessage(result.status === "sent"
        ? "Confirmation email sent. Ask your contact to check their inbox and spam folder. No alerts until they confirm."
        : result.status === "confirmed" ? "Your contact has confirmed."
        : result.error ?? "Could not send the confirmation. Please try again later.");
    } catch { setMessage("Could not send the confirmation. Check your connection."); }
    finally { setBusy(false); }
  }

  const state = status && !unavailable ? protectionState(status, now || Date.now()) : null;
  const waiting = state === "awaiting";
  const canResend = Boolean(waiting && activeToken && status && (!status.resendAt || Date.parse(status.resendAt) <= now));
  const who = name.trim() || "Your contact";
  const view = state ? VIEWS[state](who, status?.pausedUntil ?? null) : {
    Icon: AlertTriangle, tone: "warn" as const,
    title: unavailable ? "Status unavailable" : !activeToken ? "Not protected yet" : "Checking your protection…",
    text: unavailable ? "We can't reach Pulse right now, so don't assume alerts are ready." : !activeToken ? "Your online safety record isn't ready yet." : "This takes a moment.",
  };
  const toneClass = view.tone === "ok" ? "border-primary/50 bg-primary/5" : view.tone === "calm" ? "border-border bg-muted/50" : "border-destructive/50 bg-destructive/5";
  const iconClass = view.tone === "ok" ? "text-primary" : view.tone === "calm" ? "text-foreground" : "text-destructive";
  return <section role="status" aria-label="Protection status" className={`mb-5 w-full rounded-xl border-2 p-4 text-left ${toneClass}`}>
    <div className="flex items-start gap-3">
      <view.Icon className={`mt-0.5 size-7 shrink-0 ${iconClass}`} aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-3">
        <p className="text-lg font-semibold text-foreground break-words">{view.title}</p>
        <p className="text-base text-foreground/80">{view.text}</p>
        <div className="grid gap-2 sm:flex sm:flex-wrap">
          {waiting && <Button size="lg" onClick={sendConfirmation} disabled={!canResend || busy} className="min-h-12 whitespace-normal">
            {busy ? <LoaderCircle className="animate-spin" /> : <Mail />}
            {busy ? "Sending…" : status?.requestSentAt ? "Resend confirmation" : "Send confirmation email"}
          </Button>}
          {(state === "awaiting" || state === "opted_out" || state === "bounced" || unavailable) && <Button asChild size="lg" variant={waiting ? "outline" : "default"} className="min-h-12 whitespace-normal"><Link to="/emergency-contact">{state === "opted_out" ? "Add another contact" : state === "bounced" ? "Fix contact email" : waiting ? "Change contact" : "Check contact details"}</Link></Button>}
          {state === "paused" && <Button asChild size="lg" className="min-h-12"><Link to="/settings">Change pause</Link></Button>}
          {state === "protected" && <Button asChild size="lg" variant="outline" className="min-h-12"><Link to="/settings">Send a test alert</Link></Button>}
        </div>
        {waiting && !canResend && status?.resendAt && <p className="text-sm text-foreground/70">You can resend after {new Date(status.resendAt).toLocaleString()}. Pulse also reminds them after 1 day and 3 days.</p>}
        {message && <p role="status" className="text-base">{message}</p>}
      </div>
    </div>
  </section>;
}

const VIEWS: Record<ProtectionState, (who: string, pausedUntil: string | null) => { Icon: typeof AlertTriangle; tone: "ok" | "calm" | "warn"; title: string; text: string }> = {
  protected: (who) => ({ Icon: ShieldCheck, tone: "ok", title: "Protected", text: `${who} has confirmed and will be emailed if you miss two check-ins.` }),
  awaiting: (who) => ({ Icon: Clock, tone: "warn", title: `Not protected yet: waiting for ${who} to confirm`, text: "No alerts are sent until your contact taps the link in their confirmation email." }),
  opted_out: (who) => ({ Icon: UserX, tone: "warn", title: `Not protected: ${who} stopped alerts`, text: "They asked Pulse not to email them, so nobody will be alerted. Please add another contact." }),
  bounced: () => ({ Icon: MailX, tone: "warn", title: "Not protected: your contact's email bounced", text: "Emails to this address aren't arriving, so please check it or choose someone else." }),
  paused: (_who, until) => ({ Icon: PauseCircle, tone: "calm", title: "Paused", text: `No alerts are sent while you're paused${until ? `, until ${new Date(until).toLocaleString()}` : ""}.` }),
};
