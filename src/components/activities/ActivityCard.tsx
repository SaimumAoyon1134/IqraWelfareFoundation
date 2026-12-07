import { memo } from "react";
import { Link } from "react-router-dom";
import { Button, Card, LazyImage } from "@/components/common";
import { ACTIVITY_ICONS } from "./activityIcons";
import { useLanguage } from "@/hooks/useLanguage";
import type { Activity } from "@/types/content";

export const ActivityCard = memo(function ActivityCard({ activity }: { activity: Activity }) {
  const { t, language } = useLanguage();
  const Icon = ACTIVITY_ICONS[activity.icon];
  const title = activity.title[language];
  const to = `/activities/${activity.slug}`;
  return (
    <Card interactive className="flex h-full w-full flex-col">
      <LazyImage src={activity.image} alt={title} aspect="aspect-[16/10]" sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" />
      <div className="flex flex-1 flex-col p-5">
        <span className="-mt-11 mb-3 grid h-12 w-12 place-items-center rounded-full bg-gold text-ink shadow-soft ring-4 ring-white">
          <Icon aria-hidden className="h-6 w-6" />
        </span>
        <h3 className="text-h3 text-forest"><Link to={to} className="hover:underline">{title}</Link></h3>
        <p className="mt-2 flex-1 text-ink/75">{activity.summary[language]}</p>
        <Button to={to} variant="ghost" size="sm" className="mt-4 self-start">{t.home.activities.learnMore}</Button>
      </div>
    </Card>
  );
});
