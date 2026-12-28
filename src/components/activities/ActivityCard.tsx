import { memo } from "react";
import { Link } from "react-router-dom";
import { Button, Card, LazyImage } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";
import type { Activity } from "@/types/content";
import { cn } from "@/utils/cn";

/** `wide` sets the picture beside the text, for when this is the only activity in the list. */
export const ActivityCard = memo(function ActivityCard({ activity, wide = false }: { activity: Activity; wide?: boolean }) {
  const { t, language } = useLanguage();
  const title = activity.title[language];
  const to = `/activities/${activity.slug}`;
  return (
    <Card interactive className={cn("flex h-full w-full flex-col", wide && "lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]")}>
      <LazyImage
        src={activity.image}
        alt={title}
        aspect="aspect-[3/2]"
        sizes={wide ? "(min-width:1024px) 58vw, 100vw" : "(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw"}
        imgClassName="group-hover/card:scale-[1.03]"
      />
      <div className={cn("flex flex-1 flex-col p-5 sm:p-6", wide && "lg:justify-center lg:p-12")}>
        <h3 className={cn("text-forest", wide ? "text-h2" : "text-h3")}><Link to={to} className="underline decoration-transparent underline-offset-4 transition-colors hover:decoration-gold">{title}</Link></h3>
        <p className={cn("mt-2 text-ink/75", wide ? "text-lead lg:mt-4" : "flex-1")}>{activity.summary[language]}</p>
        <Button to={to} variant={wide ? "primary" : "outline"} size={wide ? "md" : "sm"} className="mt-6 self-start">{t.home.activities.learnMore}</Button>
      </div>
    </Card>
  );
});
