import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { BKASH_NUMBER } from "@/data/membership";
import { useLanguage } from "@/hooks/useLanguage";

/** The bKash number with a copy button, so nobody has to retype it. */
export function PaymentNumber() {
  const { t } = useLanguage();
  const m = t.membership;
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(BKASH_NUMBER);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch { /* copying is not allowed here: the number is on screen to read */ }
  };
  return (
    <p className="flex flex-wrap items-center gap-3">
      <span className="font-display text-2xl font-semibold tabular-nums tracking-wide text-forest">{BKASH_NUMBER}</span>
      <button type="button" onClick={() => void copy()} className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-forest ring-1 ring-forest/30 transition-colors hover:bg-mist">
        {copied ? <Check aria-hidden className="h-4 w-4" /> : <Copy aria-hidden className="h-4 w-4" />}
        <span aria-live="polite">{copied ? m.copied : m.copy}</span>
      </button>
    </p>
  );
}
