import { Clock, PauseCircle, Bell } from "lucide-react";

interface WhatsNewScreenProps {
  onDismiss: () => void;
}

export function WhatsNewScreen({ onDismiss }: WhatsNewScreenProps) {
  const features = [
    {
      icon: <Clock className="w-5 h-5" />,
      title: "Pick how often",
      body: "Check in every 24, 48 or 72 hours.",
    },
    {
      icon: <PauseCircle className="w-5 h-5" />,
      title: "Pause it",
      body: "Away somewhere? Pause check-ins and nobody gets an alert while you're gone.",
    },
    {
      icon: <Bell className="w-5 h-5" />,
      title: "Reminders",
      body: "If you want, your phone reminds you 12 hours before you're due.",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-background overflow-y-auto overscroll-contain flex flex-col items-center px-6 py-8 safe-area-pt">
      <div className="max-w-sm w-full my-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="relative inline-flex mb-4">
            <span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-40 animate-ping" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-primary" />
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-semibold mb-2 leading-tight">
            What's new in Pulse
          </h1>
          <p className="text-muted-foreground text-sm md:text-base">
            Pulse now gives you more flexibility while staying quiet and private.
          </p>
        </div>

        {/* Features */}
        <div className="space-y-3 mb-10">
          {features.map((feature, i) => (
            <div
              key={i}
              className="bg-card border border-border/60 rounded-2xl p-5 flex items-start gap-4 animate-in fade-in slide-in-from-bottom-3"
              style={{ animationDelay: `${i * 120}ms` }}
            >
              <div className="shrink-0 w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center mt-0.5">
                {feature.icon}
              </div>
              <div>
                <p className="font-medium text-sm mb-1">{feature.title}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {feature.body}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Privacy note */}
        <p className="text-xs text-muted-foreground text-center mb-6 leading-relaxed">
          There's no account to make, and we don't use cookies.
        </p>

        {/* CTA */}
        <button
          onClick={onDismiss}
          className="w-full h-12 rounded-full bg-primary text-primary-foreground font-medium shadow-[var(--shadow-soft)] hover:bg-primary/90 active:scale-[0.98] transition"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
