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
      <Reveal><SectionHeading id="faq-title" title={d.faqTitle} /></Reveal>
      <Reveal className="mt-10">
        <div className="max-w-3xl space-y-3">
          {KEYS.map((k) => (
            <details key={k} className="group rounded-2xl bg-white p-5 ring-1 ring-forest/10 open:shadow-soft">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-semibold text-forest [&::-webkit-details-marker]:hidden">
                {d.faq[k].q}
                <ChevronDown aria-hidden className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-ink/75">{d.faq[k].a}</p>
            </details>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}
