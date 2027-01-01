import { CalendarDays, Clock, UserRound } from "lucide-react";
import { dictionaries } from "@/data/i18n";
import type { Language } from "@/types";
import { cn } from "@/utils/cn";
import { formatDhakaDate, formatNumber } from "@/utils/format";

interface Props { language: Language; author: string | null; date: string; readingTime: number; className?: string }

/** Author, date and reading time. Takes its language as a prop so the admin preview can show either one. */
export function ArticleMeta({ language, author, date, readingTime, className }: Props) {
  const b = dictionaries[language].blog;
  return (
    <ul className={cn("flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-ink/70", className)}>
      {author && <li className="flex items-center gap-1.5"><UserRound aria-hidden className="h-4 w-4 text-gold-deep" /><span className="sr-only">{b.author}: </span>{author}</li>}
      <li className="flex items-center gap-1.5"><CalendarDays aria-hidden className="h-4 w-4 text-gold-deep" /><span className="sr-only">{b.published}: </span><time dateTime={date}>{formatDhakaDate(date, language)}</time></li>
      <li className="flex items-center gap-1.5"><Clock aria-hidden className="h-4 w-4 text-gold-deep" />{b.readingTime.replace("{count}", formatNumber(readingTime, language))}</li>
    </ul>
  );
}
