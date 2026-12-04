import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { AlertInfoLayout } from "@/components/AlertInfoLayout";
import { Button } from "@/components/ui/button";
import { getStopAlertsInfo, stopAlertsAction } from "@/lib/stop-alerts.functions";

const title = "Stop Pulse alerts — Pulse Safety Check-in";
const description = "Stop Pulse safety alerts about someone, stop all Pulse emails, or report misuse.";

export const Route = createFileRoute("/stop-alerts")({
  validateSearch: (s: Record<string, unknown>) => ({ t: typeof s["t"] === "string" ? s["t"].slice(0, 64) : "" }),
  loaderDeps: ({ search }) => ({ t: search.t }),
  // Read-only: opening the link never changes anything.
  loader: ({ deps }) => deps.t ? getStopAlertsInfo({ data: { token: deps.t } }) : { valid: false as const },
  head: () => ({
    meta: [
      { title }, { name: "description", content: description },
      { property: "og:title", content: title }, { property: "og:description", content: description },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" }, { name: "referrer", content: "no-referrer" },
    ],
  }),
  component: StopAlertsPage,
  errorComponent: () => <AlertInfoLayout><p>Something went wrong. Please try the link again later.</p></AlertInfoLayout>,
  notFoundComponent: () => <AlertInfoLayout><p>This link is not valid.</p></AlertInfoLayout>,
});

const DONE: Record<"record" | "never" | "report", string> = {
  record: "Done. You won't get any more Pulse alerts about this person. We've let them know so they can pick someone else.",
  never: "Done. Pulse won't email this address again, about anyone.",
  report: "Thanks. Your report has been sent to the Pulse team, and you won't get more alerts about this person.",
};

function StopAlertsPage() {
  const info = Route.useLoaderData();
  const { t } = Route.useSearch();
  const act = useServerFn(stopAlertsAction);
  const [details, setDetails] = useState("");
  const [reporting, setReporting] = useState(false);
  const m = useMutation({ mutationFn: (action: "record" | "never" | "report") => act({ data: { token: t, action, details } }) });

  if (!info.valid) return <AlertInfoLayout><h1 className="font-display text-3xl font-semibold">Link not valid</h1><p className="text-muted-foreground">This stop-alerts link doesn't work. Use the link from the most recent Pulse email.</p></AlertInfoLayout>;
  const done = m.data?.ok && m.variables ? DONE[m.variables] : null;
  return <AlertInfoLayout>
    <section className="space-y-5">
      <h1 className="font-display text-3xl font-semibold leading-tight">Stop Pulse alerts</h1>
      {done ? <p role="status" className="text-lg">{done}</p> : <>
        <p className="text-lg text-muted-foreground">You got this email because {info.name} listed you as their safety contact on Pulse. Choose what you'd like. Nothing changes until you tap a button.</p>
        <div className="grid gap-3">
          <Button size="lg" className="min-h-12 whitespace-normal" disabled={m.isPending} onClick={() => m.mutate("record")}>Stop emails about {info.name}</Button>
          <Button size="lg" variant="outline" className="min-h-12 whitespace-normal" disabled={m.isPending} onClick={() => m.mutate("never")}>Never email me from Pulse</Button>
          {!reporting
            ? <Button size="lg" variant="ghost" className="min-h-12 whitespace-normal" disabled={m.isPending} onClick={() => setReporting(true)}>Report misuse</Button>
            : <div className="space-y-2 border-t border-border pt-4">
                <label htmlFor="details" className="font-medium">What happened? (optional)</label>
                <textarea id="details" maxLength={1000} value={details} onChange={(e) => setDetails(e.target.value)} className="min-h-24 w-full rounded-md border border-input bg-background p-3" />
                <Button size="lg" variant="destructive" className="min-h-12 w-full" disabled={m.isPending} onClick={() => m.mutate("report")}>Send report</Button>
              </div>}
        </div>
        {m.data && !m.data.ok && <p role="alert" className="text-destructive">{m.data.error}</p>}
        {m.isError && <p role="alert" className="text-destructive">Something went wrong. Please try again.</p>}
      </>}
    </section>
  </AlertInfoLayout>;
}
