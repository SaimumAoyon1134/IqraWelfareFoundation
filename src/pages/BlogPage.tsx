import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { BlogCard, BlogHero, FeaturedArticle, useBlogList } from "@/components/blog";
import { Button, EmptyState, ErrorState, FilterChips, inputClass, Reveal, SearchInput, Section, SectionHeading, Skeleton } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { useAsync } from "@/hooks/useAsync";
import { useLanguage } from "@/hooks/useLanguage";
import { blogService } from "@/services/blogService";
import type { BlogSort } from "@/types/blog";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/format";

const MAX_PAGES = 50;
const GRID = "md:grid-cols-2 lg:grid-cols-3";

export default function BlogPage() {
  const { t, language } = useLanguage();
  const b = t.blog;
  // The filters live in the address, so refresh, back and shared links all keep them. The language is separate and stays too.
  const [params, setParams] = useSearchParams();
  const search = (params.get("q") ?? "").slice(0, 100);
  const category = params.get("category") ?? "";
  const sort: BlogSort = params.get("sort") === "oldest" ? "oldest" : "newest";
  const pages = Math.min(MAX_PAGES, Math.max(1, Math.floor(Number(params.get("page"))) || 1));
  const filtered = Boolean(search || category);

  const update = (patch: Record<string, string>) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("page");
      for (const [k, v] of Object.entries(patch)) { if (v) next.set(k, v); else next.delete(k); }
      return next;
    }, { replace: true });

  const [typed, setTyped] = useState(search);
  useEffect(() => setTyped(search), [search]);
  useEffect(() => {
    if (typed.trim() === search) return;
    const timer = window.setTimeout(() => update({ q: typed.trim() }), 350);
    return () => window.clearTimeout(timer);
  }); // every render on purpose: a waiting search must never act on filters that have changed since

  const featured = useAsync(() => blogService.featured(language), [language]);
  const categories = useAsync(() => blogService.categories(), []);
  // While browsing, the featured article is already shown above. While searching, it belongs in the results.
  const showFeatured = !filtered && sort === "newest";
  const list = useBlogList({ lang: language, search: search || undefined, category: category || undefined, sort, excludeFeatured: showFeatured ? "true" : undefined }, pages);

  const options = [{ value: "", label: b.allCategories }, ...(categories.data ?? []).filter((c) => c.articles > 0 || c.slug === category).map((c) => ({ value: c.slug, label: c.name[language] }))];
  const waiting = list.loading && (list.items.length === 0 || list.stale);
  const clear = () => { setTyped(""); setParams(new URLSearchParams(), { replace: true }); };
  const onlyFeatured = showFeatured && !list.loading && list.items.length === 0 && Boolean(featured.data);

  return (
    <>
      <Seo title={`${b.heroTitle} | ${t.nav.blog}`} description={b.heroText} path="/blog" />
      <BlogHero />

      {showFeatured && (featured.data ? (
        <Section tone="mist" labelledBy="featured-title" className="lg:py-20!"><Reveal><FeaturedArticle item={featured.data} /></Reveal></Section>
      ) : featured.loading ? (
        <Section tone="mist" className="lg:py-20!">
          <div aria-hidden className="max-w-4xl space-y-4"><Skeleton className="h-6 w-1/3" /><Skeleton className="h-10 w-3/4" /><Skeleton className="h-20 w-full" /><Skeleton className="h-12 w-40" /></div>
        </Section>
      ) : null)}

      <Section labelledBy="latest-title">
        <SectionHeading id="latest-title" title={b.latestTitle} />
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-8">
          <FilterChips label={b.filterLabel} value={category} onChange={(v) => update({ category: v })} options={options} />
          <div className="flex flex-col gap-3 sm:flex-row lg:w-[30rem] lg:shrink-0">
            <SearchInput value={typed} onChange={setTyped} label={b.searchLabel} placeholder={b.searchLabel} clearLabel={b.clearSearch} />
            <div className="sm:w-44 sm:shrink-0">
              <label htmlFor="blog-sort" className="sr-only">{b.sortLabel}</label>
              <select id="blog-sort" value={sort} onChange={(e) => update({ sort: e.target.value === "oldest" ? "oldest" : "" })} className={cn(inputClass, "py-2")}>
                <option value="newest">{b.newest}</option>
                <option value="oldest">{b.oldest}</option>
              </select>
            </div>
          </div>
        </div>

        <p role="status" aria-live="polite" className="mt-6 min-h-6 text-sm text-ink/70">
          {waiting ? t.common.loading : filtered && !list.failed ? b.results.replace("{count}", formatNumber(list.total, language)) : ""}
        </p>

        <div className="mt-4" aria-busy={list.loading}>
          {waiting ? (
            <ul aria-hidden className={cn("grid gap-6", GRID)}>
              {Array.from({ length: 6 }, (_, i) => (
                <li key={i} className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-forest/10 sm:p-6"><Skeleton className="h-6 w-1/3" /><Skeleton className="h-7 w-3/4" /><Skeleton className="h-16 w-full" /><Skeleton className="h-5 w-1/2" /></li>
              ))}
            </ul>
          ) : list.failed && list.items.length === 0 ? (
            <ErrorState message={b.error} onRetry={list.retry} />
          ) : list.items.length === 0 ? (
            <div className="space-y-5 text-center">
              <EmptyState message={filtered ? b.noResults : onlyFeatured ? b.moreSoon : b.emptyBlog} />
              {filtered && <Button variant="outline" size="sm" onClick={clear}>{b.clearFilters}</Button>}
            </div>
          ) : (
            <>
              {/* Each card reveals itself (RevealList plays once for the whole list, so cards added by "Load more" would stay hidden). */}
              <ul className={cn("grid gap-6", GRID)}>
                {list.items.map((item, i) => (
                  <motion.li key={item.id} className="flex" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.5, delay: (i % 3) * 0.07, ease: [0.22, 1, 0.36, 1] }}>
                    <BlogCard item={item} />
                  </motion.li>
                ))}
              </ul>
              {list.failed && <p role="alert" className="mt-8 text-center text-ink/80">{b.error}</p>}
              <div className="mt-10 flex flex-wrap justify-center gap-3">
                {list.failed ? (
                  <Button variant="outline" onClick={list.retry}>{t.common.retry}</Button>
                ) : pages < list.totalPages ? (
                  <Button variant="outline" disabled={list.loading} onClick={() => update({ page: String(pages + 1) })}>{list.loading ? t.common.loading : b.loadMore}</Button>
                ) : null}
                {filtered && <Button variant="ghost" onClick={clear}>{b.clearFilters}</Button>}
              </div>
            </>
          )}
        </div>
      </Section>
    </>
  );
}
