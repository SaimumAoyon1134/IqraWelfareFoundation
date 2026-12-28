import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, Heart, Sparkles } from "lucide-react";
import { Button, Card, ErrorState, LazyImage, PageHero, PageLoader, Reveal, Section } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { ACTIVITY_ICONS } from "@/components/activities/activityIcons";
import { useActivities } from "@/context/ActivitiesContext";
import { useLanguage } from "@/hooks/useLanguage";
import NotFoundPage from "./NotFoundPage";

export default function ActivityDetailPage() {
  const { slug } = useParams();
  const { t, language } = useLanguage();
  const { activities, loading, error, reload, getBySlug } = useActivities();
  const activity = getBySlug(slug);
  if (error && !activity) return <div className="px-5 py-24"><ErrorState message={error} onRetry={reload} /></div>;
  if (loading && !activity) return <PageLoader />;
  if (!activity) return <NotFoundPage />;

  const p = t.activitiesPage;
  const title = activity.title[language];
  const Icon = ACTIVITY_ICONS[activity.icon];
  const others = activities.filter((a) => a.id !== activity.id).slice(0, 4);

  return (
    <>
      <Seo title={title} description={activity.summary[language]} path={`/activities/${activity.slug}`} />
      <PageHero title={title} description={activity.summary[language]} />

      <Section>
        <Link to="/activities" className="mb-6 inline-flex min-h-11 items-center gap-2 font-semibold text-forest underline-offset-4 hover:underline">
          <ArrowLeft aria-hidden className="h-4 w-4" />{p.back}
        </Link>

        <div className="grid gap-12 lg:grid-cols-3">
          <div className="space-y-12 lg:col-span-2">
            <Reveal>
              <LazyImage src={activity.image} alt={title} aspect="aspect-[16/9]" priority className="rounded-3xl" sizes="(min-width:1024px) 66vw, 100vw" />
            </Reveal>

            <Reveal>
              <h2 className="text-h2 flex items-center gap-3 text-forest">
                <Icon aria-hidden className="h-8 w-8 shrink-0 text-gold-deep" />
                {p.overviewTitle}
              </h2>
              <p className="text-lead mt-5 max-w-prose whitespace-pre-line text-ink/80">{activity.description[language]}</p>
            </Reveal>

            <Reveal>
              <h2 className="text-h2 text-forest">{p.objectivesTitle}</h2>
              <ul className="mt-6 space-y-4">
                {activity.objectives[language].map((o) => (
                  <li key={o} className="flex gap-3 text-lead text-ink/85"><Check aria-hidden className="mt-1 h-5 w-5 shrink-0 text-gold-deep" />{o}</li>
                ))}
              </ul>
            </Reveal>

            <Reveal>
              <h2 className="text-h2 text-forest">{p.impactTitle}</h2>
              <ul className="mt-6 space-y-4">
                {activity.impact[language].map((o) => (
                  <li key={o} className="flex gap-3 text-lead text-ink/85"><Sparkles aria-hidden className="mt-1 h-5 w-5 shrink-0 text-gold-deep" />{o}</li>
                ))}
              </ul>
              <p className="mt-6 text-sm text-ink/70">{p.aimNote}</p>
            </Reveal>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-2xl bg-forest-dark p-7 text-white">
              <h2 className="text-h3">{p.helpTitle}</h2>
              <p className="mt-3 text-white/85">{p.helpText}</p>
              <div className="mt-6 flex flex-col gap-3">
                <Button to="/donations" variant="gold" leftIcon={<Heart aria-hidden className="h-5 w-5" />}>{t.nav.donateCta}</Button>
                <Button to="/contact" variant="outline-light">{t.home.cta.volunteer}</Button>
              </div>
            </div>
            {others.length > 0 && <Card className="p-7">
              <h2 className="text-h3 text-forest">{p.moreTitle}</h2>
              <ul className="-mx-3 mt-3 space-y-1">
                {others.map((o) => (
                  <li key={o.id}><Link to={`/activities/${o.slug}`} className="block rounded-lg px-3 py-2.5 font-medium text-forest hover:bg-mist">{o.title[language]}</Link></li>
                ))}
              </ul>
            </Card>}
          </aside>
        </div>
      </Section>
    </>
  );
}
