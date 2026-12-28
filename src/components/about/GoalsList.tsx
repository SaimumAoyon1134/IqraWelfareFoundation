import { Check } from "lucide-react";
import { RevealItem, RevealList, Section, SectionHeading } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";

const KEYS = ["g1", "g2", "g3", "g4", "g5", "g6"] as const;

export function GoalsList() {
  const { t } = useLanguage();
  const a = t.about;
  return (
    <Section tone="white" labelledBy="goals-title">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <SectionHeading id="goals-title" title={a.goalsTitle} description={a.goalsText} className="lg:sticky lg:top-32 lg:self-start" />
        <RevealList className="divide-y divide-forest/15 border-y border-forest/15">
          {KEYS.map((k) => (
            <RevealItem key={k} className="flex gap-4 py-5">
              <Check aria-hidden className="mt-1 h-5 w-5 shrink-0 text-gold-deep" />
              <p className="text-lead text-ink/85">{a.goals[k]}</p>
            </RevealItem>
          ))}
        </RevealList>
      </div>
    </Section>
  );
}
