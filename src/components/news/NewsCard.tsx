import { memo } from "react";
import { Link } from "react-router-dom";
import { CalendarDays } from "lucide-react";
import { Badge, Button, Card, LazyImage } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";
import { formatDate } from "@/utils/format";
import type { NewsItem } from "@/types/content";

export const NewsCard = memo(function NewsCard({ item }: { item: NewsItem }) {
  const { t, language } = useLanguage();
  const title = item.title[language];
  const excerpt = item.excerpt[language];
  const to = `/news/${item.slug}`;

  return (
    <Card interactive className="flex h-full w-full flex-col">
      <LazyImage
        src={item.image}
        alt={title}
        aspect="aspect-[16/10]"
        sizes="(min-width:768px) 33vw, 100vw"
      />

      <article className="flex flex-1 flex-col gap-3 p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{t.categories[item.category]}</Badge>
          {item.isSample && (
            <Badge tone="gold">{t.home.news.sample}</Badge>
          )}
        </div>

        <time dateTime={item.date} className="text-sm text-ink/60">
          {formatDate(item.date, language)}
        </time>

        <h3 className="text-h3 text-forest">
          <Link to={to} className="hover:underline">
            {title}
          </Link>
        </h3>

        {item.eventDate && (
          <p className="flex items-center gap-2 text-sm font-semibold text-forest">
            <CalendarDays aria-hidden className="h-4 w-4" />
            {formatDate(item.eventDate, language)}
          </p>
        )}

        <p className="flex-1 text-ink/75">
          {excerpt.length > 300
            ? `${excerpt.slice(0, 300).trimEnd()}...`
            : excerpt}
        </p>

        <Button
          to={to}
          variant="ghost"
          size="sm"
          className="self-start"
        >
          {t.home.news.readMore}
        </Button>
      </article>
    </Card>
  );
});
