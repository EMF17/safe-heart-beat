import { CircleCheck, CircleX } from "lucide-react";

const goodFit = [
  "You want a simple, free check-in routine in a browser, with no account, ads or GPS tracking.",
  "You have one trusted person who can confirm their email and check on you after an alert.",
  "You can tap “I’m OK” every 24, 48 or 72 hours, and reconnect so offline check-ins can sync.",
  "You’re comfortable with an online safety record and email-only alerts that are not guaranteed.",
];

const poorFit = [
  "You need emergency help, a monitored response service, or someone to call emergency services for you.",
  "You need alerts to arrive immediately or with guaranteed delivery.",
  "You don’t have a trusted contact who can confirm and respond to email.",
  "You need more than one contact, or you can’t check in regularly even with reminders and vacation pauses.",
];

export function CompetitorComparison() {
  return (
    <div className="mt-8">
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-3xl border border-border/60 bg-card p-6 text-left shadow-[var(--shadow-soft)]">
          <div className="flex items-center gap-2">
            <CircleCheck className="h-5 w-5 text-primary" aria-hidden="true" />
            <h3 className="font-display text-xl font-semibold">Pulse may fit you if…</h3>
          </div>
          <ul className="mt-5 space-y-4">
            {goodFit.map((item) => (
              <li key={item} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
                <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-3xl border border-border/60 bg-card p-6 text-left shadow-[var(--shadow-soft)]">
          <div className="flex items-center gap-2">
            <CircleX className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            <h3 className="font-display text-xl font-semibold">Pulse is not for you if…</h3>
          </div>
          <ul className="mt-5 space-y-4">
            {poorFit.map((item) => (
              <li key={item} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
                <CircleX className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <p className="mt-5 text-center text-sm leading-relaxed text-muted-foreground">
        Pulse works best as one layer of your safety arrangements, never the only one.
      </p>
    </div>
  );
}
