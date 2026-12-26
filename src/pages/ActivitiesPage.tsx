import { AsyncContent, PageHero, Reveal, Section, SkeletonGrid } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { ActivityCard } from "@/components/activities";
import { useActivities } from "@/context/ActivitiesContext";
import { useLanguage } from "@/hooks/useLanguage";

export default function ActivitiesPage() {
  const { t } = useLanguage();
  const { activities, loading, error, reload } = useActivities();
  return (
    <>
      <Seo title={t.nav.activities} description={t.activitiesPage.description} path="/activities" />
      <PageHero title={t.nav.activities} description={t.activitiesPage.description} />
      <Section tone="white">
        <AsyncContent loading={loading} error={error} onRetry={reload} skeleton={<SkeletonGrid count={8} columns="sm:grid-cols-2 lg:grid-cols-4" />}>
          <Reveal>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {activities.map((a) => <li key={a.id} className="flex"><ActivityCard activity={a} /></li>)}
            </ul>
          </Reveal>
        </AsyncContent>
      </Section>
    </>
  );
}
