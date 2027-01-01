import type { ReactNode } from "react";
import { Badge, LazyImage } from "@/components/common";
import { dictionaries } from "@/data/i18n";
import type { BlogArticle } from "@/types/blog";
import { formatDhakaDate } from "@/utils/format";
import { ArticleMeta } from "./ArticleMeta";
import { RichText } from "./RichText";

export type ArticleViewData = Pick<BlogArticle, "language" | "title" | "excerpt" | "image" | "author" | "date" | "updated" | "readingTime" | "tags" | "content"> & { category: { name: string } | null };

/**
 * The article itself. The public page and the administrator's preview both use this, so the preview is the real design.
 * Labels follow the article's language. `preview` lowers the title to <h2>: the admin screen already has its own <h1>.
 */
export function ArticleView({ article: a, preview = false, children }: { article: ArticleViewData; preview?: boolean; children?: ReactNode }) {
  const b = dictionaries[a.language].blog;
  const Title = preview ? "h2" : "h1";
  return (
    <article lang={a.language}>
      <header className="mx-auto max-w-3xl">
        {a.category && <Badge>{a.category.name}</Badge>}
        <Title className="text-title mt-4 break-words text-forest">{a.title}</Title>
        <p className="text-lead mt-5 text-ink/80">{a.excerpt}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-forest/12 pt-5">
          <ArticleMeta language={a.language} author={a.author} date={a.date} readingTime={a.readingTime} />
          {a.updated && <p className="text-sm text-ink/70">{b.updated}: <time dateTime={a.updated}>{formatDhakaDate(a.updated, a.language)}</time></p>}
        </div>
      </header>
      {a.image && (
        <LazyImage src={a.image.url} srcSet={a.image.srcSet ?? undefined} alt={a.image.alt} aspect="aspect-[16/9]" priority sizes="(min-width:1100px) 64rem, 100vw" className="mx-auto mt-10 max-w-5xl rounded-3xl" />
      )}
      <div className="mx-auto mt-10 max-w-[44rem]">
        <RichText html={a.content} />
        {a.tags.length > 0 && (
          <ul aria-label={b.tags} className="mt-10 flex flex-wrap gap-2">
            {a.tags.map((tag) => <li key={tag} className="rounded-lg bg-mist px-3 py-1 text-sm text-forest">#{tag}</li>)}
          </ul>
        )}
        {children}
      </div>
    </article>
  );
}
