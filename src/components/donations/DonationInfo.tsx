import { Link } from "react-router-dom";
import { FileText, HeartHandshake, ShieldCheck, Users, type LucideIcon } from "lucide-react";
import { AsyncContent, Card, Reveal, Section, SectionHeading, SkeletonGrid } from "@/components/common";
import { ACTIVITY_ICONS } from "@/components/activities/activityIcons";
import { useActivities } from "@/context/ActivitiesContext";
import { useLanguage } from "@/hooks/useLanguage";
import { formatNumber } from "@/utils/format";

export function WhyDonate() {
  const { t } = useLanguage();
  const d = t.donatePage;
  const items: { key: keyof typeof d.why; Icon: LucideIcon }[] = [
    { key: "reach", Icon: HeartHandshake }, { key: "trust", Icon: ShieldCheck }, { key: "together", Icon: Users },
  ];
  return (
    <Section labelledBy="why-title">
      <Reveal><SectionHeading id="why-title" title={d.whyTitle} description={d.whyText} /></Reveal>
      <Reveal className="mt-12">
        <ul className="grid gap-6 md:grid-cols-3">
          {items.map(({ key, Icon }) => (
            <li key={key} className="flex">
              <Card className="w-full p-7">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-forest text-white"><Icon aria-hidden className="h-6 w-6" /></span>
                <h3 className="text-h3 mt-5 text-forest">{d.why[key].title}</h3>
                <p className="mt-2 text-ink/75">{d.why[key].text}</p>
              </Card>
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}

export function DonationPurposes() {
  const { t, language } = useLanguage();
  const { activities, loading, error, reload } = useActivities();
  return (
    <Section tone="white" labelledBy="purposes-title">
      <Reveal><SectionHeading id="purposes-title" title={t.donatePage.purposesTitle} description={t.donatePage.purposesText} /></Reveal>
      <div className="mt-10">
        <AsyncContent loading={loading} error={error} onRetry={reload} skeleton={<SkeletonGrid count={4} columns="sm:grid-cols-2 lg:grid-cols-4" />}>
          <Reveal>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {activities.map((a) => {
                const Icon = ACTIVITY_ICONS[a.icon];
                return (
                  <li key={a.id}>
                    <Link to={`/activities/${a.slug}`} className="flex items-center gap-4 rounded-2xl bg-mist p-4 font-semibold text-forest transition hover:-translate-y-0.5 hover:shadow-soft motion-reduce:hover:translate-y-0">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold text-ink"><Icon aria-hidden className="h-5 w-5" /></span>
                      {a.title[language]}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </AsyncContent>
      </div>
    </Section>
  );
}

export function DonationSteps() {
  const { t, language } = useLanguage();
  const d = t.donatePage;
  const keys = ["s1", "s2", "s3", "s4"] as const;
  return (
    <Section labelledBy="steps-title">
      <Reveal><SectionHeading id="steps-title" title={d.stepsTitle} /></Reveal>
      <Reveal className="mt-12">
        <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {keys.map((k, i) => (
            <li key={k} className="relative rounded-2xl bg-white p-6 shadow-soft ring-1 ring-forest/8">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-gold font-display text-lg font-bold text-ink">{formatNumber(i + 1, language)}</span>
              <h3 className="text-h3 mt-4 text-forest">{d.steps[k].title}</h3>
              <p className="mt-2 text-ink/75">{d.steps[k].text}</p>
            </li>
          ))}
        </ol>
      </Reveal>
    </Section>
  );
}

export function Transparency() {
  const { t } = useLanguage();
  const d = t.donatePage;
  const items: { key: keyof typeof d.transparency; Icon: LucideIcon }[] = [
    { key: "use", Icon: FileText }, { key: "official", Icon: ShieldCheck }, { key: "reports", Icon: HeartHandshake },
  ];
  return (
    <Section tone="white" labelledBy="transparency-title">
      <Reveal><SectionHeading id="transparency-title" title={d.transparencyTitle} description={d.transparencyText} /></Reveal>
      <Reveal className="mt-12">
        <ul className="grid gap-6 md:grid-cols-3">
          {items.map(({ key, Icon }) => (
            <li key={key} className="rounded-2xl border-l-4 border-gold bg-mist p-6">
              <Icon aria-hidden className="h-7 w-7 text-forest" />
              <h3 className="text-h3 mt-4 text-forest">{d.transparency[key].title}</h3>
              <p className="mt-2 text-ink/75">{d.transparency[key].text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-ink/65">{d.reportsNone}</p>
      </Reveal>
    </Section>
  );
}
