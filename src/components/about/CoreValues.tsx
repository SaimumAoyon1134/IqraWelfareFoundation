import { ClipboardCheck, FileCheck2, HandHelping, Heart, ShieldCheck, Users, type LucideIcon } from "lucide-react";
import { Card, Reveal, Section, SectionHeading } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";

type ValueKey = keyof ReturnType<typeof useLanguage>["t"]["about"]["values"];
const VALUES: { key: ValueKey; icon: LucideIcon }[] = [
  { key: "compassion", icon: Heart },
  { key: "integrity", icon: ShieldCheck },
  { key: "transparency", icon: FileCheck2 },
  { key: "service", icon: HandHelping },
  { key: "inclusion", icon: Users },
  { key: "accountability", icon: ClipboardCheck },
];

export function CoreValues() {
  const { t } = useLanguage();
  const a = t.about;
  return (
    <Section tone="mist" labelledBy="values-title">
      <Reveal><SectionHeading id="values-title" title={a.valuesTitle} description={a.valuesText} /></Reveal>
      <Reveal className="mt-12">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {VALUES.map(({ key, icon: Icon }) => (
            <li key={key} className="flex">
              <Card interactive className="w-full p-7">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-forest text-white"><Icon aria-hidden className="h-6 w-6" /></span>
                <h3 className="text-h3 mt-5 text-forest">{a.values[key].title}</h3>
                <p className="mt-2 text-ink/75">{a.values[key].text}</p>
              </Card>
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
