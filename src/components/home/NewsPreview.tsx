import { AsyncContent, Button, EmptyState, RevealItem, RevealList, Section, SectionHeading, SkeletonGrid } from "@/components/common";
import { NewsCard } from "@/components/news";
import { useNews } from "@/context/NewsContext";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/utils/cn";
import { columnsFor } from "@/utils/grid";

export function NewsPreview() {
  const { t } = useLanguage();
  const { news, loading, error, reload } = useNews();
  const n = t.home.news;
  const latest = news.slice(0, 3);
  // Three stories: the newest leads, the other two sit beside it.
  const withLead = latest.length === 3;
  return (
    <Section labelledBy="news-title">
      <SectionHeading id="news-title" title={n.title} description={n.text} action={<Button to="/news" variant="outline">{n.viewAll}</Button>} />
      <div className="mt-10 lg:mt-14">
        <AsyncContent loading={loading} error={error} onRetry={reload} skeleton={<SkeletonGrid />}>
          {latest.length === 0 ? (
            <EmptyState />
          ) : (
            <RevealList className={cn("grid gap-6", withLead ? "lg:grid-cols-2" : columnsFor(latest.length))}>
              {latest.map((item, i) => (
                <RevealItem key={item.id} className={cn("flex", withLead && i === 0 && "lg:row-span-2")}>
                  <NewsCard item={item} layout={!withLead ? "card" : i === 0 ? "lead" : "row"} />
                </RevealItem>
              ))}
            </RevealList>
          )}
        </AsyncContent>
      </div>
    </Section>
  );
}
