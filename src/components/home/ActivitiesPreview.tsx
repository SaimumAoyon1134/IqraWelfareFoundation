import { AsyncContent, Button, Reveal, Section, SectionHeading, SkeletonGrid } from "@/components/common";
import { ActivityCard } from "@/components/activities";
import { useActivities } from "@/context/ActivitiesContext";
import { useLanguage } from "@/hooks/useLanguage";

export function ActivitiesPreview() {
  const { t } = useLanguage();
  const { activities, loading, error, reload } = useActivities();
  const a = t.home.activities;
  return (
    <Section tone="white" labelledBy="activities-title">
      <Reveal><SectionHeading id="activities-title" title={a.title} description={a.text} /></Reveal>
      <div className="mt-12">
        <AsyncContent loading={loading} error={error} onRetry={reload} skeleton={<SkeletonGrid count={4} columns="sm:grid-cols-2 lg:grid-cols-4" />}>
          <Reveal>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {activities.filter((x) => x.featuredOnHome).map((item) => (
                <li key={item.id} className="flex"><ActivityCard activity={item} /></li>
              ))}
            </ul>
          </Reveal>
        </AsyncContent>
      </div>
      <div className="mt-12"><Button to="/activities" variant="outline">{a.viewAll}</Button></div>
    </Section>
  );
}
