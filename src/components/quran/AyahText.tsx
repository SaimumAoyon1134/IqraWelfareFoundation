import { cn } from "@/utils/cn";

/** Keeps each pause mark (U+06D6 to U+06DC) on the same line as the word before it. The text itself is unchanged. */
const WORD_WITH_PAUSE = /(\S+ [\u06D6-\u06DC])/;

/** Quranic Arabic. A plain element on purpose: never give the text itself an animation. */
export function AyahText({ arabic, className }: { arabic: string; className?: string }) {
  return (
    <blockquote lang="ar" dir="rtl" className={cn("text-quran", className)}>
      {arabic.split(WORD_WITH_PAUSE).map((part, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{part}</span> : part))}
    </blockquote>
  );
}
