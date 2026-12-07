import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, MapPin } from "lucide-react";
import { Badge, Button, Card, Container, ErrorState, JsonLd, LazyImage, PageHero, PageLoader, Section } from "@/components/common";
import { newsSchema } from "@/utils/schema";
import { Seo } from "@/components/common/Seo";
import { NewsCard } from "@/components/news";
import { useNews } from "@/context/NewsContext";
import { useLanguage } from "@/hooks/useLanguage";
import { formatDate } from "@/utils/format";
import NotFoundPage from "./NotFoundPage";

export default function NewsDetailPage() {
  const { slug } = useParams();
  const { t, language } = useLanguage();
  const { news, loading, error, reload, getBySlug } = useNews();
  const item = getBySlug(slug);
  if (error && !item) return <div className="px-5 py-24"><ErrorState message={error} onRetry={reload} /></div>;
  if (loading && !item) return <PageLoader />;
  if (!item) return <NotFoundPage />;

  const p = t.newsPage;
  const title = item.title[language];
  const related = [...news]
    .filter((n) => n.id !== item.id)
    .sort((a, b) => Number(b.category === item.category) - Number(a.category === item.category) || b.date.localeCompare(a.date))
    .slice(0, 3);

  return (
    <>
      <Seo title={title} description={item.excerpt[language]} path={`/news/${item.slug}`} />
      {/* Structured data only for real content: sample items must not reach search engines as facts. */}
      {!item.isSample && <JsonLd data={newsSchema(item, language, t.brand.name)} />}
      <PageHero title={title} description={item.excerpt[language]} />

      <Section>
        <Container className="max-w-4xl px-0 sm:px-0 lg:px-0">
          <Link to="/news" className="mb-8 inline-flex items-center gap-2 font-semibold text-forest hover:underline">
            <ArrowLeft aria-hidden className="h-4 w-4" />{p.back}
          </Link>

          <LazyImage src={item.image} alt={title} aspect="aspect-[16/9]" priority className="rounded-3xl shadow-lift" sizes="(min-width:1024px) 896px, 100vw" />

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Badge>{t.categories[item.category]}</Badge>
            {item.isSample && <Badge tone="gold">{t.home.news.sample}</Badge>}
            <span className="text-sm text-ink/65">{p.published}: <time dateTime={item.date}>{formatDate(item.date, language)}</time></span>
          </div>

          {item.eventDate && (
            <Card className="mt-8 border-l-4 border-gold p-6">
              <h2 className="text-h3 text-forest">{p.eventDetails}</h2>
              <dl className="mt-4 space-y-3">
                <div className="flex items-center gap-3"><CalendarDays aria-hidden className="h-5 w-5 text-forest" /><dt className="font-semibold">{p.eventDate}:</dt><dd><time dateTime={item.eventDate}>{formatDate(item.eventDate, language)}</time></dd></div>
                {item.location && <div className="flex items-center gap-3"><MapPin aria-hidden className="h-5 w-5 text-forest" /><dt className="font-semibold">{p.eventLocation}:</dt><dd>{item.location[language]}</dd></div>}
              </dl>
            </Card>
          )}

          <div className="mt-8 max-w-prose space-y-5 text-lead text-ink/85">
            {item.body[language].map((para) => <p key={para}>{para}</p>)}
          </div>
          <Button to="/news" variant="outline" className="mt-10">{p.back}</Button>
        </Container>
      </Section>

      <Section tone="mist" labelledBy="related-title">
        <h2 id="related-title" className="text-h2 text-forest">{p.relatedTitle}</h2>
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {related.map((n) => <li key={n.id} className="flex"><NewsCard item={n} /></li>)}
        </ul>
      </Section>
    </>
  );
}
