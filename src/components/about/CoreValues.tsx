import { ClipboardCheck, FileCheck2, HandHelping, Heart, ShieldCheck, Users, type LucideIcon } from "lucide-react";
import { RevealItem, RevealList, Section, SectionHeading } from "@/components/common";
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
      <SectionHeading id="values-title" title={a.valuesTitle} description={a.valuesText} />
      <RevealList className="mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
        {VALUES.map(({ key, icon: Icon }) => (
          <RevealItem key={key} className="border-t border-forest/20 pt-6">
            <Icon aria-hidden className="h-7 w-7 text-gold-deep" />
            <h3 className="text-h3 mt-4 text-forest">{a.values[key].title}</h3>
            <p className="mt-2 max-w-sm text-ink/75">{a.values[key].text}</p>
          </RevealItem>
        ))}
      </RevealList>
    </Section>
  );
}
