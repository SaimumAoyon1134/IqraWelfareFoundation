import { useState } from "react";
import { Check, Copy, Landmark, ShieldAlert, Smartphone } from "lucide-react";
import { AsyncContent, Badge, Card, Reveal, Section, SectionHeading, SkeletonGrid } from "@/components/common";
import { useDonation } from "@/context/DonationContext";
import { USE_MOCK } from "@/services/api";
import { useLanguage } from "@/hooks/useLanguage";
import type { DonationMethodId } from "@/types/content";

const ICON = { bkash: Smartphone, nagad: Smartphone, bank: Landmark } as const;

export function PaymentMethods() {
  const { t, language } = useLanguage();
  const d = t.donatePage;
  const { methods, loading, error, reload } = useDonation();
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      setTimeout(() => setCopied((c) => (c === key ? null : c)), 2000);
    } catch {
      /* clipboard unavailable: the value is still visible to copy by hand */
    }
  };

  // With the secure gateway live, manual payment details only appear if the foundation verified some.
  const anyVerified = methods.some((m) => m.verified && m.details.length > 0);
  if (!USE_MOCK && !loading && !error && !anyVerified) return null;

  return (
    <Section id="methods" tone="white" labelledBy="methods-title">
      <Reveal><SectionHeading id="methods-title" title={d.methodsTitle} description={d.methodsText} /></Reveal>
      <Reveal className="mt-12">
        <AsyncContent loading={loading} error={error} onRetry={reload} skeleton={<SkeletonGrid />}>
        <ul className="grid gap-6 md:grid-cols-3">
          {methods.map((m) => {
            const Icon = ICON[m.id as DonationMethodId];
            const live = m.verified && m.details.length > 0;
            return (
              <li key={m.id} className="flex">
                <Card className="flex w-full flex-col gap-4 p-6">
                  <div className="flex items-center gap-4">
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-forest text-white"><Icon aria-hidden className="h-6 w-6" /></span>
                    <div>
                      <h3 className="text-h3 text-forest">{d.methods[m.id].name}</h3>
                      <p className="text-sm text-ink/65">{d.methods[m.id].type}</p>
                    </div>
                  </div>
                  <Badge tone={live ? "green" : "gold"} className="self-start">{live ? d.verifiedBadge : d.pendingBadge}</Badge>
                  {live ? (
                    <dl className="space-y-3">
                      {m.details.map((row) => {
                        const key = `${m.id}-${row.value}`;
                        return (
                          <div key={key} className="rounded-xl bg-mist p-3">
                            <dt className="text-sm text-ink/65">{row.label[language]}</dt>
                            <dd className="flex items-center justify-between gap-3">
                              <span className="break-all font-semibold text-forest">{row.value}</span>
                              <button type="button" onClick={() => copy(key, row.value)} className="inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold text-forest hover:bg-white">
                                {copied === key ? <Check aria-hidden className="h-4 w-4" /> : <Copy aria-hidden className="h-4 w-4" />}
                                <span aria-live="polite">{copied === key ? d.copied : d.copy}</span>
                              </button>
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  ) : (
                    <p className="text-ink/70">{d.methodPending}</p>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
        </AsyncContent>
        <p className="mt-8 flex items-start gap-3 rounded-2xl bg-gold-soft p-4 text-ink">
          <ShieldAlert aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-forest" />{d.safety}
        </p>
      </Reveal>
    </Section>
  );
}
