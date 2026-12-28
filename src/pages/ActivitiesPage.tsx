import { AsyncContent, EmptyState, PageHero, RevealItem, RevealList, Section, SkeletonGrid } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { ActivityCard } from "@/components/activities";
import { useActivities } from "@/context/ActivitiesContext";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/utils/cn";
import { columnsFor } from "@/utils/grid";

export default function ActivitiesPage() {
  const { t } = useLanguage();
  const { activities, loading, error, reload } = useActivities();
  return (
    <>
      <Seo title={t.nav.activities} description={t.activitiesPage.description} path="/activities" />
      <PageHero title={t.nav.activities} description={t.activitiesPage.description} />
      <Section tone="white">
        <AsyncContent loading={loading} error={error} onRetry={reload} skeleton={<SkeletonGrid count={8} columns="sm:grid-cols-2 lg:grid-cols-4" />}>
          {activities.length === 0 ? (
            <EmptyState />
          ) : (
            <RevealList className={cn("grid gap-6", columnsFor(activities.length))}>
              {activities.map((a) => <RevealItem key={a.id} className="flex"><ActivityCard activity={a} wide={activities.length === 1} /></RevealItem>)}
            </RevealList>
          )}
        </AsyncContent>
      </Section>
    </>
  );
}
