import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Hand,
  Mail,
  ShieldCheck,
  ChevronRight,
  Clock,
  Plane,
  Bell,
  Globe2,
  Lock,
  HeartPulse,
  Smartphone,
} from "lucide-react";
import { HomeTourDemo } from "@/components/HomeTourDemo";
import { Button } from "@/components/ui/button";
import { AlertPreview } from "@/components/AlertPreview";
import { CompetitorComparison } from "@/components/CompetitorComparison";

export const Route = createFileRoute("/")({
  component: LandingPage,
  head: () => ({
    meta: [
      { title: "Pulse Safety Check-in — Free safety app for people who live alone" },
      {
        name: "description",
        content:
          "A free safety check-in for people living alone. Our server checks for missed check-ins every hour, even if your phone is off. No account or cookies.",
      },
      { property: "og:type", content: "website" }, { name: "twitter:title", content: "Pulse Safety Check-in — Free safety app for people who live alone" },
      { property: "og:title", content: "Pulse Safety Check-in — Free safety app for people who live alone" },
      {
        property: "og:description",
        content:
          "One tap records your check-in. If you miss two check-ins, our server emails your contact, even if your phone is off.",
      },
      { property: "og:url", content: "https://pulse-checkin.app/" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: "https://pulse-checkin.app/og-image.png" },
      { name: "twitter:image", content: "https://pulse-checkin.app/og-image.png" },
    ],
    links: [{ rel: "canonical", href: "https://pulse-checkin.app/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "Pulse Safety Check-in",
          applicationCategory: "HealthApplication",
          operatingSystem: "Web",
          url: "https://pulse-checkin.app/",
          description:
            "A privacy-first safety check-in for people who live alone. After two missed windows, our server emails your contact even if your phone is off or Pulse is closed.",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }),
      },
    ],
  }),
});

function LandingPage() {
  const [returning, setReturning] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setReturning(window.localStorage.getItem("pulse:onboardingCompleted") === "true");
  }, []);

  return (
    <div className="min-h-screen">
      <SiteHeader returning={returning} />
      <main>
        <Hero returning={returning} />
        <Honesty />
        <HowItWorks />
        <Features />
        <Comparison />
        <PrivacySection />
        <Faq />
        <ClosingCta returning={returning} />
      </main>
      <SiteFooter />
    </div>
  );
}

function SiteHeader({ returning }: { returning: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/50 bg-background/70 backdrop-blur-xl">
      <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="relative inline-flex">
            <span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-40 animate-ping" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
          </span>
          <span className="font-display font-semibold tracking-tight">Pulse</span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          <Link
            to="/emergency-numbers"
            className="hidden sm:inline-flex text-sm text-muted-foreground hover:text-foreground px-3 py-2 rounded-full transition"
          >
            Emergency numbers
          </Link>
          <Link
            to="/privacy-policy"
            className="hidden sm:inline-flex text-sm text-muted-foreground hover:text-foreground px-3 py-2 rounded-full transition"
          >
            Privacy
          </Link>
          <Link
            to="/app"
            className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-primary text-primary-foreground text-sm font-medium shadow-[var(--shadow-soft)] hover:bg-primary/90 active:scale-[0.98] transition"
          >
            {returning ? "Open Pulse" : "Get started"}
            <ChevronRight className="w-4 h-4" />
          </Link>
        </nav>
      </div>
    </header>
  );
}

function Hero({ returning }: { returning: boolean }) {
  return (
    <section className="relative overflow-hidden">
      <div className="max-w-5xl mx-auto px-5 pt-16 pb-20 md:pt-24 md:pb-28 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/70 px-4 py-1.5 text-xs font-medium text-muted-foreground">
          <HeartPulse className="w-3.5 h-3.5 text-primary" />
          Free · No account · Local check-ins work offline
        </span>

        <h1 className="mt-6 font-display text-4xl sm:text-5xl md:text-6xl font-semibold leading-[1.05] tracking-tight max-w-3xl mx-auto">
          Miss two check-ins,
          <span className="block text-primary">and someone who cares finds out.</span>
        </h1>

        <p className="mt-6 text-base md:text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
          Pulse Safety Check-in is a two-second “I’m OK” for people who live alone. Our
          server checks every hour and emails your contact, even if your phone is off.
        </p>

        <p className="mt-4 text-sm text-muted-foreground max-w-xl mx-auto">
          Not an emergency service, and email delivery can't be guaranteed.{" "}
          <Link to="/how-alerts-work" className="font-medium text-primary hover:underline">How alerts work</Link>
        </p>

        <div className="mt-9 flex flex-col sm:flex-row gap-3 justify-center items-center">
          <Link
            to="/app"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-13 px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-medium shadow-[var(--shadow-pulse)] hover:bg-primary/90 active:scale-[0.98] transition"
          >
            {returning ? "Open my check-in" : "Set up my safety net"}
            <ChevronRight className="w-4 h-4" />
          </Link>
          <a
            href="#try-it"
            className="w-full sm:w-auto inline-flex items-center justify-center h-13 px-8 py-3.5 rounded-full border border-border/70 bg-card/60 font-medium hover:bg-card transition"
          >
            See how it works
          </a>
        </div>

        <p className="mt-5 text-xs text-muted-foreground">
          Takes about 60 seconds to set up.
        </p>

        <AlertPreview />

        <HomeTourDemo />
      </div>
    </section>
  );
}

function Honesty() {
  const items = [
    { title: "Where it can fail", body: "Our checks run hourly, emails can land in spam or bounce, and a contact who hasn't confirmed gets nothing. We list every known gap.", to: "/how-alerts-work" as const, label: "Read the limits" },
    { title: "Is it working right now?", body: "The status page shows when the last check for missed check-ins ran, in minutes, not a green tick.", to: "/status" as const, label: "See live status" },
    { title: "Try it before you trust it", body: "Send your contact a test alert and see exactly what they'd receive.", to: "/how-alerts-work" as const, label: "Send a test alert", hash: "test-alert" },
  ];
  return (
    <section className="border-t border-border/50">
      <div className="max-w-5xl mx-auto px-5 py-20 md:py-24">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight">
            The safety app that tells you exactly when it can fail.
          </h2>
          <p className="mt-4 text-muted-foreground">
            Most safety apps promise you're always covered. We'd rather show you how Pulse works, where it can let you down, and how to check it yourself.
          </p>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {items.map((i) => (
            <div key={i.title} className="rounded-3xl border border-border/60 bg-card p-6 shadow-[var(--shadow-soft)]">
              <h3 className="font-medium">{i.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{i.body}</p>
              <Link to={i.to} hash={i.hash} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                {i.label}
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      icon: <Mail className="w-5 h-5" />,
      title: "Add one trusted contact",
      body: "A friend, sibling, neighbour or parent. Just a name and an email — that is the whole setup.",
    },
    {
      icon: <Hand className="w-5 h-5" />,
      title: "Tap once every 48 hours",
      body: "One button says you're fine. Pick a 24, 48 or 72 hour rhythm to match how you actually live.",
    },
    {
      icon: <ShieldCheck className="w-5 h-5" />,
      title: "An email after missed check-ins",
      body: "After two missed windows, our server emails your contact with your local emergency number, even if your phone is off.",
    },
  ];

  return (
    <section id="how-it-works" className="scroll-mt-20 border-t border-border/50 bg-card/40">
      <div className="max-w-5xl mx-auto px-5 py-20 md:py-24">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight">
            Three steps to your check-in routine.
          </h2>
          <p className="mt-4 text-muted-foreground">
            No feeds, no pressure, no guilt — just a simple check-in routine.
            Missed check-ins are watched by our server, so your phone doesn't need to stay on.
          </p>
        </div>

        <ol className="mt-14 grid gap-5 md:grid-cols-3">
          {steps.map((step, i) => (
            <li
              key={step.title}
              className="relative rounded-3xl border border-border/60 bg-card p-6 shadow-[var(--shadow-soft)]"
            >
              <span className="absolute -top-3 left-6 inline-flex items-center justify-center w-7 h-7 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                {i + 1}
              </span>
              <div className="mt-2 w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                {step.icon}
              </div>
              <h3 className="mt-4 font-medium">{step.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Features() {
  const features = [
    {
      icon: <Clock className="w-5 h-5" />,
      title: "Your own rhythm",
      body: "Choose a 24, 48 or 72 hour window depending on how often you're in touch with people.",
    },
    {
      icon: <Plane className="w-5 h-5" />,
      title: "Vacation mode",
      body: "Heading somewhere without signal? Pause check-ins for a day, three days or a week.",
    },
    {
      icon: <Bell className="w-5 h-5" />,
      title: "Gentle reminders",
      body: "A notification 12 hours and 4 hours before your window closes. Never a nag.",
    },
    {
      icon: <Globe2 className="w-5 h-5" />,
      title: "Worldwide emergency numbers",
      body: "Searchable numbers for 167 countries, stored offline and included in every alert email.",
    },
    {
      icon: <Lock className="w-5 h-5" />,
      title: "Clear about your data",
      body: "No sign-up, no ads, no cookies. Saving a contact stores contact details, check-ins and alert settings online. This is required for alerts, not an optional backup.",
    },
    {
      icon: <HeartPulse className="w-5 h-5" />,
      title: "Check-in history",
      body: "See every check-in you've made, so you can spot your own patterns at a glance.",
    },
    {
      icon: <ShieldCheck className="w-5 h-5" />,
      title: "AI safety checklist",
      body: "Send your living situation and region to Lovable AI for a personal preparedness checklist. The finished list is saved on your device.",
    },
    {
      icon: <Smartphone className="w-5 h-5" />,
      title: "Move to a new phone",
      body: "An optional Sync Code or passkey restores your existing online safety record on a new phone. Sync Codes can also be scanned as a QR code and always expire.",
    },
  ];

  return (
    <section className="max-w-5xl mx-auto px-5 py-20 md:py-24">
      <div className="text-center max-w-xl mx-auto">
        <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight">
          Built for real life, not perfect habits
        </h2>
        <p className="mt-4 text-muted-foreground">
          Life gets busy, plans change, you travel. Pulse bends around all of it.
        </p>
      </div>

      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <div
            key={f.title}
            className="rounded-3xl border border-border/60 bg-card/70 p-6 hover:bg-card hover:shadow-[var(--shadow-soft)] transition"
          >
            <div className="w-10 h-10 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center">
              {f.icon}
            </div>
            <h3 className="mt-4 font-medium">{f.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              {f.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Comparison() {
  return (
    <section className="max-w-4xl mx-auto px-5 py-20 md:py-24">
      <div className="text-center max-w-xl mx-auto">
        <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight">
          How Pulse compares
        </h2>
        <p className="mt-4 text-muted-foreground">
          Pulse and Snug take different approaches to staying in touch. Compare their published plans below. Pulse is free, with no sign-up or GPS tracking.
        </p>
      </div>
      <CompetitorComparison />
    </section>
  );
}

const FAQS = [
  {
    q: "When is my emergency contact emailed?",
    a: "Our server emails your contact after you miss two check-in windows in a row, checking every hour, even if your phone is off or Pulse is closed. With a 48-hour rhythm that's 96 hours; with 24 hours it's 48 hours; with 72 hours it's 144 hours. Pausing stops alerts completely. Email delivery is not guaranteed.",
  },
  {
    q: "Will alerts work if my phone is off or Pulse is closed?",
    a: "Yes. Your last check-in, interval and pause dates are saved on our server, which checks every hour and sends the alert itself. A check-in tapped while offline only counts once your phone reconnects. Email delivery can't be guaranteed, so don't use Pulse as your only safety arrangement. In an emergency, contact local emergency services directly.",
  },
  {
    q: "Do I need an account?",
    a: "No sign-up or password is required. Saving a contact creates an online record under a random ID, so our server can alert your contact even if your phone is off. A Sync Code or passkey lets you restore it on a new phone.",
  },
  {
    q: "What if I get a new phone?",
    a: "Create a sync code in Settings, then type it or scan its QR code on the new device to bring your contact and history across. You can make the code expire automatically.",
  },
  {
    q: "Does Pulse track my location?",
    a: "Never. Your region is guessed from your device's language and time zone so alerts include the right emergency numbers.",
  },
  {
    q: "Is it really free?",
    a: "Yes. No ads, no subscription.",
  },
  {
    q: "Does it call emergency services?",
    a: "No. After two missed check-ins, Pulse emails your confirmed contact and asks them to check on you, with local emergency numbers so they know who to call. Our server sends it even if your phone is off; email delivery can't be guaranteed.",
  },
];

function Faq() {
  return (
    <section className="border-t border-border/50 bg-card/40">
      <div className="max-w-3xl mx-auto px-5 py-20 md:py-24">
        <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-center">
          Questions people ask
        </h2>
        <div className="mt-10 space-y-3">
          {FAQS.map((f) => (
            <details key={f.q} className="group rounded-2xl border border-border/60 bg-card p-5">
              <summary className="cursor-pointer list-none font-medium flex items-center justify-between gap-3">
                {f.q}
                <ChevronRight className="w-4 h-4 shrink-0 transition group-open:rotate-90" />
              </summary>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

const PRIVACY_POINTS = [
  {
    title: "What's stored",
    summary: "Saving a contact creates an online safety record. It's required for alerts, not an optional backup.",
    more: "The record holds your contact's name and email, your optional name, your latest check-in time, up to 500 check-ins, your check-in interval, pause dates and region code. These are personal data, even under a random record ID. A copy is also kept on your device. Sync Codes and passkeys are optional ways to restore this record on a new phone. Pulse does not use GPS or read your address book, and counts visits without cookies.",
  },
  {
    title: "Who sees it",
    summary: "Only your confirmed contact, and only Pulse's fixed alert message.",
    more: "Alert emails are sent through Resend to the confirmed contact saved in your record. The optional checklist sends your description and region to Lovable AI only with your explicit consent. QR scanning stays on your device; no camera images are saved.",
  },
  {
    title: "How to delete it",
    summary: "Delete your safety record any time in Settings. Records with no check-in for six months are deleted automatically.",
    more: "Deleting removes your online safety record, check-in history and alert records, then clears the copy on your device.",
  },
];

function PrivacySection() {
  return (
    <section className="border-y border-border/50 bg-card/40">
      <div className="max-w-3xl mx-auto px-5 py-20 md:py-24 text-center">
        <div className="inline-flex w-12 h-12 rounded-full bg-primary/10 text-primary items-center justify-center">
          <Lock className="w-5 h-5" />
        </div>
        <h2 className="mt-5 font-display text-3xl md:text-4xl font-semibold tracking-tight">
          A safety app shouldn’t watch you
        </h2>
        <ul className="mt-8 space-y-3 text-left">
          {PRIVACY_POINTS.map((p) => (
            <li key={p.title} className="rounded-2xl border border-border/60 bg-card p-5">
              <p className="font-medium">{p.title}</p>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{p.summary}</p>
              <details className="group mt-2">
                <summary className="cursor-pointer list-none text-sm font-medium text-primary inline-flex items-center gap-1">
                  Read more
                  <ChevronRight className="w-4 h-4 transition group-open:rotate-90" />
                </summary>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{p.more}</p>
              </details>
            </li>
          ))}
        </ul>
        <Link
          to="/privacy-policy"
          className="mt-7 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          Read the privacy policy
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}

function ClosingCta({ returning }: { returning: boolean }) {
  return (
    <section className="max-w-3xl mx-auto px-5 py-20 md:py-28 text-center">
      <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight">
        Set it up today. Hope you never need it.
      </h2>
      <p className="mt-4 text-muted-foreground">
        One contact, one button, one minute of setup.
      </p>
      <Link
        to="/app"
        className="mt-9 inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-primary text-primary-foreground font-medium shadow-[var(--shadow-pulse)] hover:bg-primary/90 active:scale-[0.98] transition"
      >
        {returning ? "Open my check-in" : "Set up my safety net"}
        <ChevronRight className="w-4 h-4" />
      </Link>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-border/50">
      <div className="max-w-5xl mx-auto px-5 py-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} Pulse · Your quiet safety net</p>
        <nav className="flex flex-wrap items-center justify-center gap-5">
          <Link to="/how-alerts-work" className="hover:text-foreground">How alerts work</Link>
          <Link to="/status" className="hover:text-foreground">Alert status</Link>
          <Link to="/app" className="hover:text-foreground transition">
            Open app
          </Link>
          <Link to="/demumu-alternative" className="hover:text-foreground transition">
            Demumu alternative
          </Link>
          <Link to="/zh-hk" className="hover:text-foreground transition">
            中文
          </Link>
          <Link to="/emergency-numbers" className="hover:text-foreground transition">
            Emergency numbers
          </Link>
          <Link to="/privacy-policy" className="hover:text-foreground transition">
            Privacy
          </Link>
          <Link to="/terms" className="hover:text-foreground transition">
            Terms
          </Link>
        </nav>
      </div>
    </footer>
  );
}
