import { Link } from "react-router-dom";
import { FileText, HeartHandshake, ShieldCheck, Users, type LucideIcon } from "lucide-react";
import { AsyncContent, EmptyState, Reveal, RevealItem, RevealList, Section, SectionHeading, SkeletonGrid } from "@/components/common";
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
      <SectionHeading id="why-title" title={d.whyTitle} description={d.whyText} />
      <RevealList className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-3 lg:mt-14">
        {items.map(({ key, Icon }) => (
          <RevealItem key={key} className="border-t border-forest/20 pt-6">
            <Icon aria-hidden className="h-7 w-7 text-gold-deep" />
            <h3 className="text-h3 mt-4 text-forest">{d.why[key].title}</h3>
            <p className="mt-2 max-w-sm text-ink/75">{d.why[key].text}</p>
          </RevealItem>
        ))}
      </RevealList>
    </Section>
  );
}

export function DonationPurposes() {
  const { t, language } = useLanguage();
  const { activities, loading, error, reload } = useActivities();
  return (
    <Section tone="white" labelledBy="purposes-title">
      <SectionHeading id="purposes-title" title={t.donatePage.purposesTitle} description={t.donatePage.purposesText} />
      <div className="mt-10">
        <AsyncContent loading={loading} error={error} onRetry={reload} skeleton={<SkeletonGrid count={4} columns="sm:grid-cols-2 lg:grid-cols-4" />}>
          {activities.length === 0 ? (
            <EmptyState />
          ) : (
            <RevealList className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {activities.map((a) => {
                const Icon = ACTIVITY_ICONS[a.icon];
                return (
                  <RevealItem key={a.id} className="flex">
                    <Link to={`/activities/${a.slug}`} className="flex min-h-18 w-full items-center gap-4 rounded-2xl bg-mist px-5 py-4 font-semibold text-forest transition-colors duration-200 hover:bg-forest hover:text-white [&:hover>svg]:text-gold">
                      <Icon aria-hidden className="h-6 w-6 shrink-0 text-gold-deep transition-colors" />
                      {a.title[language]}
                    </Link>
                  </RevealItem>
                );
              })}
            </RevealList>
          )}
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
      <SectionHeading id="steps-title" title={d.stepsTitle} />
      <RevealList as="ol" className="mt-10 grid lg:mt-14 lg:grid-cols-4">
        {keys.map((k, i) => (
          // A line joins each step to the next: down the side on phones, across the top on wide screens.
          <RevealItem key={k} className="group relative pb-10 pl-16 last:pb-0 lg:pb-0 lg:pl-0 lg:pr-8 lg:pt-16">
            <span aria-hidden className="absolute bottom-0 left-5 top-5 w-px bg-gold/60 group-last:hidden lg:bottom-auto lg:left-0 lg:right-0 lg:h-px lg:w-auto" />
            <span className="absolute left-0 top-0 grid h-10 w-10 place-items-center rounded-full bg-forest font-display text-lg font-semibold text-white">{formatNumber(i + 1, language)}</span>
            <h3 className="text-h3 pt-1.5 text-forest lg:pt-0">{d.steps[k].title}</h3>
            <p className="mt-2 text-ink/75">{d.steps[k].text}</p>
          </RevealItem>
        ))}
      </RevealList>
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
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <SectionHeading id="transparency-title" title={d.transparencyTitle} description={d.transparencyText} />
        <Reveal>
          <ul className="divide-y divide-forest/15 border-y border-forest/15">
            {items.map(({ key, Icon }) => (
              <li key={key} className="flex gap-5 py-6">
                <Icon aria-hidden className="mt-0.5 h-6 w-6 shrink-0 text-gold-deep" />
                <div>
                  <h3 className="text-h3 text-forest">{d.transparency[key].title}</h3>
                  <p className="mt-1 text-ink/75">{d.transparency[key].text}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-ink/70">{d.reportsNone}</p>
        </Reveal>
      </div>
    </Section>
  );
}
