import { Check, Mail } from "lucide-react";

/** Static illustration: the daily screen on a phone and the email a contact receives. Nothing is sent. */
export function AlertPreview() {
  return (
    <section aria-labelledby="contact-receives" className="mt-16 max-w-4xl mx-auto">
      <h2 id="contact-receives" className="font-display text-2xl md:text-3xl font-semibold tracking-tight">What your contact receives</h2>
      <p className="mt-2 text-muted-foreground">A sample of the email sent after two missed check-ins.</p>
    <div className="mt-8 grid gap-6 md:grid-cols-[auto_minmax(0,1fr)] items-center text-left max-w-4xl mx-auto">
      <figure className="mx-auto">
        <div className="w-[230px] rounded-[2.5rem] border-[10px] border-foreground/90 bg-background shadow-[var(--shadow-soft)] overflow-hidden">
          <div className="h-5 flex justify-center pt-1.5">
            <span className="h-1.5 w-16 rounded-full bg-foreground/80" />
          </div>
          <div className="px-5 pt-6 pb-8 text-center">
            <p className="text-xs text-muted-foreground">Next check-in due</p>
            <p className="mt-1 font-display text-lg font-semibold">Thu, 9:00 pm</p>
            <div className="mt-7 mx-auto w-32 h-32 rounded-full bg-primary text-primary-foreground flex flex-col items-center justify-center shadow-[var(--shadow-pulse)]">
              <Check className="w-8 h-8" />
              <span className="mt-1 font-semibold">I’m OK</span>
            </div>
            <p className="mt-7 text-xs text-muted-foreground">Last check-in: today, 8:12 am</p>
          </div>
        </div>
        <figcaption className="mt-3 text-center text-xs text-muted-foreground">Your daily screen</figcaption>
      </figure>

      <figure>
        <div className="rounded-3xl border border-border/60 bg-card shadow-[var(--shadow-soft)] overflow-hidden">
          <div className="border-b border-border/60 px-5 py-3 text-xs text-muted-foreground space-y-0.5">
            <p className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> From: Pulse Safety</p>
            <p>To: Sam</p>
            <p className="font-medium text-foreground text-sm pt-1">Pulse Safety Alert: Alex missed two check-ins</p>
          </div>
          <div className="px-5 py-4 text-sm space-y-3">
            <p>Alex has missed two check-ins in a row on Pulse. Please call or text them to make sure they're okay.</p>
            <div className="rounded-2xl bg-secondary/60 p-3">
              <p className="text-muted-foreground">If you cannot reach them, here is the emergency number for their region:</p>
              <p className="mt-2">📍 Region: Hong Kong</p>
              <p className="mt-1 flex justify-between font-medium"><span>Emergency</span><span>999</span></p>
            </div>
            <p className="text-xs text-muted-foreground">No location tracking. This is an automated safety alert from Pulse.</p>
            <p className="text-xs"><span className="text-primary underline underline-offset-2">Stop alerts about me</span></p>
          </div>
        </div>
        <figcaption className="mt-3 text-center text-xs text-muted-foreground">What your contact receives (sample)</figcaption>
      </figure>
    </div>
    </section>
  );
}
