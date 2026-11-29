import { useEffect, useState } from "react";
import { Share, SquarePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const DISMISS_KEY = "pulse:installPromptDismissed";

type DeferredPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

export function InstallPrompt() {
  const [mode, setMode] = useState<"hidden" | "ios" | "android">("hidden");
  const [deferred, setDeferred] = useState<DeferredPrompt | null>(null);

  useEffect(() => {
    const w = window as Window & { Capacitor?: { isNativePlatform?: () => boolean }; navigator: Navigator & { standalone?: boolean } };
    const installed = w.matchMedia("(display-mode: standalone)").matches || w.navigator.standalone === true || w.Capacitor?.isNativePlatform?.() === true;
    if (installed || localStorage.getItem(DISMISS_KEY)) return;
    const ua = navigator.userAgent;
    const isIos = /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
    if (isIos) {
      setMode("ios");
      return;
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as DeferredPrompt);
      setMode("android");
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (mode === "hidden") return null;
  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, "1");
    setMode("hidden");
  };

  return (
    <section aria-label="Add Pulse to your home screen" className="relative mb-5 w-full rounded-2xl border bg-card p-4 text-left">
      <button type="button" onClick={dismiss} aria-label="Not now" className="absolute right-3 top-3 text-muted-foreground">
        <X className="size-4" />
      </button>
      <p className="pr-6 font-semibold">Check in with one tap from your home screen</p>
      {mode === "ios" ? (
        <ol className="mt-2 space-y-1 text-sm text-muted-foreground">
          <li>1. In Safari, tap <Share className="inline size-4" aria-label="Share" /> Share.</li>
          <li>2. Choose <SquarePlus className="inline size-4" aria-hidden="true" /> “Add to Home Screen”.</li>
          <li>3. Tap “Add”. Pulse then opens straight to your “I’m OK” button.</li>
        </ol>
      ) : (
        <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <p className="min-w-0 text-sm text-muted-foreground">Add Pulse like an app, so checking in takes a second.</p>
          <Button
            size="sm"
            className="shrink-0"
            onClick={async () => {
              await deferred?.prompt();
              dismiss();
            }}
          >
            Add to home screen
          </Button>
        </div>
      )}
    </section>
  );
}
