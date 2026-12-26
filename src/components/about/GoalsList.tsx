import { CheckCircle2 } from "lucide-react";
import { Reveal, Section, SectionHeading } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";

const KEYS = ["g1", "g2", "g3", "g4", "g5", "g6"] as const;

export function GoalsList() {
  const { t } = useLanguage();
  const a = t.about;
  return (
    <Section tone="white" labelledBy="goals-title">
      <Reveal><SectionHeading id="goals-title" title={a.goalsTitle} description={a.goalsText} /></Reveal>
      <Reveal className="mt-12">
        <ul className="grid gap-x-12 gap-y-6 md:grid-cols-2">
          {KEYS.map((k) => (
            <li key={k} className="flex gap-4 border-b border-forest/10 pb-6">
              <CheckCircle2 aria-hidden className="mt-0.5 h-6 w-6 shrink-0 text-emerald" />
              <p className="text-lead text-ink/85">{a.goals[k]}</p>
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
