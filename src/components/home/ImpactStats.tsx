import { BadgeCheck, FolderKanban, HeartHandshake, Users, type LucideIcon } from "lucide-react";
import { AsyncContent, CountUp, Section, SectionHeading } from "@/components/common";
import { useOrganization } from "@/context/OrganizationContext";
import { useLanguage } from "@/hooks/useLanguage";
import type { ImpactKey } from "@/types/content";

const ICONS: Record<ImpactKey, LucideIcon> = {
  peopleHelped: HeartHandshake,
  projects: FolderKanban,
  volunteers: Users,
  campaigns: BadgeCheck,
};

const StatsSkeleton = () => (
  <div className="mt-14 grid grid-cols-2 gap-6 lg:grid-cols-4">
    {[0, 1, 2, 3].map((i) => <div key={i} className="h-32 animate-pulse rounded-xl bg-white/10" />)}
  </div>
);

/** Counters are GSAP-driven, so this section deliberately has no Framer Reveal wrapper. */
export function ImpactStats() {
  const { t } = useLanguage();
  const { impact, loading, error, reload } = useOrganization();
  const i = t.home.impact;
  return (
    <Section tone="forest" labelledBy="impact-title">
      <SectionHeading id="impact-title" tone="light" title={i.title} description={i.text} />
      <AsyncContent loading={loading} error={error} onRetry={reload} skeleton={<StatsSkeleton />}>
        <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-white/20 pt-10 lg:mt-14 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none lg:gap-x-10 lg:pt-12">
          {impact.stats.map(({ key, value }) => {
            const Icon = ICONS[key];
            return (
              <div key={key} className="flex flex-col">
                <Icon aria-hidden className="h-7 w-7 text-gold" />
                <dd className="order-2 mt-4 font-display text-5xl font-medium leading-none tracking-tight tabular-nums sm:text-6xl lg:text-7xl"><CountUp value={value} /></dd>
                <dt className="order-3 mt-3 text-lead text-white/85">{i[key]}</dt>
              </div>
            );
          })}
        </dl>
      </AsyncContent>
    </Section>
  );
}
