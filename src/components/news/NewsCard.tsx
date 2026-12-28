import { memo } from "react";
import { Link } from "react-router-dom";
import { CalendarDays } from "lucide-react";
import { Badge, Button, Card, LazyImage } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";
import type { NewsItem } from "@/types/content";
import { cn } from "@/utils/cn";
import { formatDate } from "@/utils/format";

interface Props {
  item: NewsItem;
  /** card: grids. lead: the first story, set larger. row: small picture beside the text. */
  layout?: "card" | "lead" | "row";
}

export const NewsCard = memo(function NewsCard({ item, layout = "card" }: Props) {
  const { t, language } = useLanguage();
  const title = item.title[language];
  const to = `/news/${item.slug}`;
  const lead = layout === "lead";
  const row = layout === "row";
  return (
    <Card interactive className={cn("flex h-full w-full flex-col", row && "sm:grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]")}>
      <LazyImage
        src={item.image}
        alt={title}
        aspect={row ? "aspect-[3/2] sm:aspect-auto" : "aspect-[3/2]"}
        sizes={lead ? "(min-width:1024px) 55vw, 100vw" : row ? "(min-width:1024px) 18vw, (min-width:640px) 40vw, 100vw" : "(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw"}
        className={cn(row && "sm:min-h-full")}
        imgClassName={cn("group-hover/card:scale-[1.03]", row && "sm:absolute sm:inset-0")}
      />
      <article className={cn("flex flex-1 flex-col p-5 sm:p-6", lead && "lg:p-8")}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Badge>{t.categories[item.category]}</Badge>
          <time dateTime={item.date} className="text-sm text-ink/70">{formatDate(item.date, language)}</time>
        </div>
        <h3 className={cn("mt-3 text-forest", lead ? "text-statement" : "text-h3")}>
          <Link to={to} className="underline decoration-transparent underline-offset-4 transition-colors hover:decoration-gold">{title}</Link>
        </h3>
        {item.eventDate && (
          <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-forest">
            <CalendarDays aria-hidden className="h-4 w-4" />
            {formatDate(item.eventDate, language)}
          </p>
        )}
        <p className={cn("mt-2 text-ink/75", row ? "line-clamp-3" : "line-clamp-4", lead && "text-lead")}>{item.excerpt[language]}</p>
        <div className="mt-auto pt-5">
          <Button to={to} variant="outline" size="sm">{t.home.news.readMore}</Button>
        </div>
      </article>
    </Card>
  );
});
