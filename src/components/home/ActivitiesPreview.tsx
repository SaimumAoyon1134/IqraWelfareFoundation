import { AsyncContent, Button, EmptyState, RevealItem, RevealList, Section, SectionHeading, SkeletonGrid } from "@/components/common";
import { ActivityCard } from "@/components/activities";
import { useActivities } from "@/context/ActivitiesContext";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/utils/cn";
import { columnsFor } from "@/utils/grid";

export function ActivitiesPreview() {
  const { t } = useLanguage();
  const { activities, loading, error, reload } = useActivities();
  const a = t.home.activities;
  const featured = activities.filter((x) => x.featuredOnHome);
  return (
    <Section tone="white" labelledBy="activities-title">
      <SectionHeading id="activities-title" title={a.title} description={a.text} action={<Button to="/activities" variant="outline">{a.viewAll}</Button>} />
      <div className="mt-10 lg:mt-14">
        <AsyncContent loading={loading} error={error} onRetry={reload} skeleton={<SkeletonGrid count={4} columns="sm:grid-cols-2 lg:grid-cols-4" />}>
          {featured.length === 0 ? (
            <EmptyState />
          ) : (
            <RevealList className={cn("grid gap-6", columnsFor(featured.length))}>
              {featured.map((item) => (
                <RevealItem key={item.id} className="flex"><ActivityCard activity={item} wide={featured.length === 1} /></RevealItem>
              ))}
            </RevealList>
          )}
        </AsyncContent>
      </div>
    </Section>
  );
}
