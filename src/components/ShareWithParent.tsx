import { useState } from "react";
import { Check, Share2 } from "lucide-react";

const SHARE_URL = "https://pulse-checkin.app/";

/** Shares Pulse with the Web Share API, or copies the link where sharing isn't available. */
export function ShareWithParent() {
  const [copied, setCopied] = useState(false);

  async function share() {
    const data = {
      title: "Pulse",
      text: "A free daily “I’m OK” check-in. If you miss two, I get an email. Can you set it up?",
      url: SHARE_URL,
    };
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(SHARE_URL);
    } catch {
      window.prompt("Copy this link:", SHARE_URL);
      return;
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  }

  return (
    <button
      type="button"
      onClick={share}
      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-13 px-8 py-3.5 rounded-full border-2 border-primary text-primary font-medium hover:bg-primary/10 active:scale-[0.98] transition"
    >
      {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
      <span aria-live="polite">{copied ? "Link copied" : "Send Pulse to a parent"}</span>
    </button>
  );
}
