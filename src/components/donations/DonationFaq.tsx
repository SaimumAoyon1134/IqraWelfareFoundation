import { ChevronDown } from "lucide-react";
import { Reveal, Section, SectionHeading } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";

const KEYS = ["q1", "q2", "q3", "q4", "q5", "q6"] as const;

/** Native <details> accordion: keyboard and screen-reader support without extra JS. */
export function DonationFaq() {
  const { t } = useLanguage();
  const d = t.donatePage;
  return (
    <Section labelledBy="faq-title">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
      <SectionHeading id="faq-title" title={d.faqTitle} className="lg:sticky lg:top-32 lg:self-start" />
      <Reveal>
        <div className="divide-y divide-forest/15 border-y border-forest/15">
          {KEYS.map((k) => (
            <details key={k} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg py-5 font-display text-lg font-semibold text-forest transition-colors hover:text-gold-deep [&::-webkit-details-marker]:hidden">
                {d.faq[k].q}
                <ChevronDown aria-hidden className="h-5 w-5 shrink-0 text-gold-deep transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <p className="max-w-prose pb-6 pr-9 text-ink/80">{d.faq[k].a}</p>
            </details>
          ))}
        </div>
      </Reveal>
      </div>
    </Section>
  );
}
