import { memo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Badge, Button, Card, LazyImage } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";
import type { BlogCard as BlogCardData } from "@/types/blog";
import { ArticleMeta } from "./ArticleMeta";

/** Says which language an article is in when it has no version in the visitor's language. */
function OtherLanguage({ item }: { item: BlogCardData }) {
  const { t } = useLanguage();
  return item.translated ? null : <Badge tone="gold">{t.blog.onlyIn[item.language]}</Badge>;
}

export const BlogCard = memo(function BlogCard({ item, as: Title = "h3" }: { item: BlogCardData; as?: "h2" | "h3" }) {
  const { t, language } = useLanguage();
  const to = `/blog/${item.slug}`;
  return (
    <Card interactive className="flex h-full w-full flex-col">
      <LazyImage
        src={item.image?.url} srcSet={item.image?.srcSet ?? undefined} alt={item.image?.alt ?? item.title} aspect="aspect-[16/10]"
        sizes="(min-width:1024px) 30vw, (min-width:768px) 50vw, 100vw" imgClassName="group-hover/card:scale-[1.03]"
      />
      <article className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          {item.category && <Badge>{item.category.name}</Badge>}
          <OtherLanguage item={item} />
        </div>
        <div lang={item.language}>
          <Title className="text-h3 mt-3 text-forest">
            <Link to={to} className="underline decoration-transparent underline-offset-4 transition-colors hover:decoration-gold">{item.title}</Link>
          </Title>
          <p className="mt-2 line-clamp-3 text-ink/75">{item.excerpt}</p>
        </div>
        <div className="mt-auto pt-5">
          <ArticleMeta language={language} author={item.author} date={item.date} readingTime={item.readingTime} className="border-t border-forest/10 pt-4" />
          <Link to={to} className="group/more mt-4 inline-flex min-h-10 items-center gap-2 font-semibold text-forest underline-offset-4 hover:underline">
            {t.blog.readMore}<span className="sr-only">: {item.title}</span>
            <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover/more:translate-x-1" />
          </Link>
        </div>
      </article>
    </Card>
  );
});

/** The article the administrator chose to feature, set large above the grid. */
export function FeaturedArticle({ item }: { item: BlogCardData }) {
  const { t, language } = useLanguage();
  const to = `/blog/${item.slug}`;
  return (
    <article className="group/card grid items-center gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-14">
      <LazyImage
        src={item.image?.url} srcSet={item.image?.srcSet ?? undefined} alt={item.image?.alt ?? item.title} aspect="aspect-[16/10]" priority
        sizes="(min-width:1024px) 55vw, 100vw" className="rounded-3xl shadow-lift" imgClassName="group-hover/card:scale-[1.02]"
      />
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="dark">{t.blog.featured}</Badge>
          {item.category && <Badge className="bg-white">{item.category.name}</Badge>}
          <OtherLanguage item={item} />
        </div>
        <div lang={item.language}>
          <h2 id="featured-title" className="text-h2 mt-4 text-forest">
            <Link to={to} className="underline decoration-transparent underline-offset-4 transition-colors hover:decoration-gold">{item.title}</Link>
          </h2>
          <p className="text-lead mt-4 line-clamp-4 text-ink/80">{item.excerpt}</p>
        </div>
        <ArticleMeta language={language} author={item.author} date={item.date} readingTime={item.readingTime} className="mt-6" />
        <Button to={to} className="mt-7" rightIcon={<ArrowRight aria-hidden className="h-4 w-4" />}>{t.blog.readArticle}</Button>
      </div>
    </article>
  );
}
