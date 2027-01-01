import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Languages } from "lucide-react";
import { ArticleView, BlogCard, ShareBar } from "@/components/blog";
import { Button, Container, ErrorState, JsonLd, RevealItem, RevealList, Section, Skeleton } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { SITE } from "@/data/site";
import { useLanguage } from "@/hooks/useLanguage";
import { useAsync } from "@/hooks/useAsync";
import { ApiError } from "@/services/api";
import { blogService } from "@/services/blogService";
import type { BlogLink } from "@/types/blog";
import { cn } from "@/utils/cn";
import { blogSchema } from "@/utils/schema";
import NotFoundPage from "./NotFoundPage";

function ArticleSkeleton() {
  return (
    <div aria-hidden className="mx-auto max-w-3xl space-y-5">
      <Skeleton className="h-6 w-32" /><Skeleton className="h-12 w-full" /><Skeleton className="h-12 w-2/3" /><Skeleton className="h-16 w-full" />
      <Skeleton className="aspect-[16/9] w-full rounded-3xl" />
      {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className={cn("h-5", i % 3 === 2 ? "w-2/3" : "w-full")} />)}
    </div>
  );
}

function Neighbour({ link, label, next }: { link: BlogLink; label: string; next?: boolean }) {
  return (
    <Link to={`/blog/${link.slug}`} className={cn("group flex flex-col gap-1 rounded-2xl bg-white p-5 ring-1 ring-forest/10 transition-shadow hover:shadow-lift", next && "text-right sm:col-start-2")}>
      <span className={cn("flex items-center gap-2 text-sm font-semibold text-gold-deep", next && "justify-end")}>
        {!next && <ArrowLeft aria-hidden className="h-4 w-4" />}{label}{next && <ArrowRight aria-hidden className="h-4 w-4" />}
      </span>
      <span className="line-clamp-2 font-semibold text-forest group-hover:underline">{link.title}</span>
    </Link>
  );
}

export default function BlogDetailPage() {
  const { slug = "" } = useParams();
  const { t, language, setLanguage } = useLanguage();
  const b = t.blog;
  const { data, loading, error, retry } = useAsync(
    () => blogService.get(slug, language).catch((err: unknown) => {
      if (err instanceof ApiError && (err.status === 404 || err.status === 422)) return null; // no such article (or not a possible address)
      throw err;
    }),
    [slug, language],
  );

  /*
   * Each language version has its own address. Opening a link shows the version it belongs to (a shared Bangla link opens
   * in Bangla, for people and for search engines). After that the visitor's language switch leads, and the address in the
   * bar follows it. The address is replaced without a navigation, so the page does not reload or jump to the top.
   */
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (!data) return;
    if (!settled && data.slugLanguage !== language && data.slugs[data.slugLanguage]) { setLanguage(data.slugLanguage); return; }
    setSettled(true);
    const path = `/blog/${data.slug}`;
    if (window.location.pathname !== path) window.history.replaceState(window.history.state, "", path);
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return <div className="px-5 py-24"><ErrorState message={b.error} onRetry={retry} /></div>;
  if (!loading && data === null) return <NotFoundPage />;
  const a = settled ? data : null;
  const url = a ? `${SITE.url}/blog/${a.slug}` : "";

  return (
    <>
      {a && (
        <>
          <Seo
            title={a.seo.title} description={a.seo.description} path={`/blog/${a.slug}`} image={a.image?.url} imageAlt={a.image?.alt} language={a.language}
            article={{ published: a.date, modified: a.updated, section: a.category?.name, tags: a.tags }}
            alternates={a.slugs.en && a.slugs.bn ? { en: `/blog/${a.slugs.en}`, bn: `/blog/${a.slugs.bn}` } : undefined}
          />
          <JsonLd data={blogSchema(a, url, t.brand.name)} />
        </>
      )}
      <Section className="py-8! sm:py-10! lg:py-14!">
        <Link to="/blog" className="mb-8 inline-flex min-h-11 items-center gap-2 font-semibold text-forest underline-offset-4 hover:underline">
          <ArrowLeft aria-hidden className="h-4 w-4" />{b.backToAll}
        </Link>
        {!a ? (
          <div role="status" aria-busy="true"><span className="sr-only">{t.common.loading}</span><ArticleSkeleton /></div>
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={`${a.id}-${a.language}-${a.translated}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
              {!a.translated && (
                <div role="note" className="mx-auto mb-8 flex max-w-3xl items-start gap-3 rounded-2xl bg-gold-soft p-4 text-ink">
                  <Languages aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-gold-deep" /><p>{b.notTranslated}</p>
                </div>
              )}
              <ArticleView article={a}>
                <div className="mt-10 border-t border-forest/12 pt-6"><ShareBar url={url} title={a.title} /></div>
              </ArticleView>
            </motion.div>
          </AnimatePresence>
        )}
        {a && (a.previous || a.next) && (
          <nav aria-label={b.moreArticles} className="mx-auto mt-12 grid max-w-[44rem] gap-4 sm:grid-cols-2">
            {a.previous && <Neighbour link={a.previous} label={b.previous} />}
            {a.next && <Neighbour link={a.next} label={b.next} next />}
          </nav>
        )}
      </Section>

      {a && a.related.length > 0 && (
        <Section tone="mist" labelledBy="related-title">
          <h2 id="related-title" className="text-h2 text-forest">{b.related}</h2>
          <RevealList className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {a.related.map((r) => <RevealItem key={r.id} className="flex"><BlogCard item={r} /></RevealItem>)}
          </RevealList>
          <Container className="mt-10 text-center"><Button to="/blog" variant="outline">{b.backToAll}</Button></Container>
        </Section>
      )}
    </>
  );
}
