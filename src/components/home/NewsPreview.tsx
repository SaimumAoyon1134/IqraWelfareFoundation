import { AsyncContent, Button, Reveal, Section, SectionHeading, SkeletonGrid } from "@/components/common";
import { NewsCard } from "@/components/news";
import { useNews } from "@/context/NewsContext";
import { useLanguage } from "@/hooks/useLanguage";

export function NewsPreview() {
  const { t } = useLanguage();
  const { news, loading, error, reload } = useNews();
  const n = t.home.news;
  return (
    <Section labelledBy="news-title">
      <Reveal><SectionHeading id="news-title" title={n.title} description={n.text} /></Reveal>
      <div className="mt-12">
        <AsyncContent loading={loading} error={error} onRetry={reload} skeleton={<SkeletonGrid />}>
          <Reveal>
            <ul className="grid gap-6 md:grid-cols-3">
              {news.slice(0, 3).map((item) => <li key={item.id} className="flex"><NewsCard item={item} /></li>)}
            </ul>
          </Reveal>
        </AsyncContent>
      </div>
      <div className="mt-12"><Button to="/news" variant="outline">{n.viewAll}</Button></div>
    </Section>
  );
}
