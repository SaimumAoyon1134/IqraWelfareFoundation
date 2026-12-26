import { useDeferredValue, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { CalendarDays } from "lucide-react";
import { AsyncContent, Badge, Card, EmptyState, FilterChips, PageHero, Reveal, SearchInput, Section, SectionHeading, SkeletonGrid } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { NewsCard } from "@/components/news";
import { useNews } from "@/context/NewsContext";
import { useLanguage } from "@/hooks/useLanguage";
import { formatDate } from "@/utils/format";
import { Link } from "react-router-dom";
import type { NewsCategory } from "@/types/content";

type Filter = "all" | NewsCategory;
const CATEGORIES: NewsCategory[] = ["news", "announcement", "event"];

export default function NewsPage() {
  const { t, language } = useLanguage();
  const { news, loading, error, reload } = useNews();
  const [params, setParams] = useSearchParams();
  const raw = params.get("category");
  const category: Filter = CATEGORIES.includes(raw as NewsCategory) ? (raw as NewsCategory) : "all";
  const query = params.get("q") ?? "";
  const deferredQuery = useDeferredValue(query);

  const update = (key: string, value: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value && value !== "all") next.set(key, value); else next.delete(key);
      return next;
    }, { replace: true });

  const filtered = useMemo(() => {
    const q = deferredQuery.trim().toLocaleLowerCase();
    return news.filter((n) => {
      if (category !== "all" && n.category !== category) return false;
      if (!q) return true;
      return `${n.title[language]} ${n.excerpt[language]}`.toLocaleLowerCase().includes(q);
    });
  }, [news, category, deferredQuery, language]);

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = news.filter((n) => n.eventDate && n.eventDate >= today).sort((a, b) => a.eventDate!.localeCompare(b.eventDate!));
  const p = t.newsPage;

  return (
    <>
      <Seo title={t.nav.news} description={p.description} path="/news" />
      <PageHero title={t.nav.news} description={p.description} />

      {upcoming.length > 0 && (
        <Section tone="mist" labelledBy="upcoming-title">
          <Reveal>
            <SectionHeading id="upcoming-title" title={p.upcomingTitle} />
            <ul className="mt-8 grid gap-4 md:grid-cols-2">
              {upcoming.map((e) => (
                <li key={e.id}>
                  <Card interactive className="flex items-center gap-5 p-5">
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-forest text-white"><CalendarDays aria-hidden className="h-7 w-7" /></span>
                    <div className="min-w-0">
                      <time dateTime={e.eventDate} className="text-sm font-semibold text-forest">{formatDate(e.eventDate!, language)}</time>
                      <h3 className="text-h3 text-forest"><Link to={`/news/${e.slug}`} className="hover:underline">{e.title[language]}</Link></h3>
                      {e.isSample && <Badge tone="gold" className="mt-1">{t.home.news.sample}</Badge>}
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
          </Reveal>
        </Section>
      )}

      <Section>
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <FilterChips
            label={p.filterLabel}
            value={category}
            onChange={(v) => update("category", v)}
            options={[{ value: "all", label: p.all }, ...CATEGORIES.map((c) => ({ value: c, label: t.categories[c] }))]}
          />
          <SearchInput value={query} onChange={(v) => update("q", v)} label={p.searchLabel} placeholder={p.searchPlaceholder} clearLabel={p.clear} />
        </div>

        <p role="status" aria-live="polite" className="mt-6 text-sm text-ink/65">{p.results.replace("{count}", String(filtered.length))}</p>

        <div className="mt-6">
          <AsyncContent loading={loading} error={error} onRetry={reload} skeleton={<SkeletonGrid count={6} columns="md:grid-cols-2 lg:grid-cols-3" />}>
            {filtered.length === 0 ? (
              <EmptyState message={p.noResults} />
            ) : (
              <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filtered.map((n) => <li key={n.id} className="flex"><NewsCard item={n} /></li>)}
              </ul>
            )}
          </AsyncContent>
        </div>
      </Section>
    </>
  );
}
