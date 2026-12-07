import { memo } from "react";
import { Badge, Button, Card, LazyImage, ProgressBar } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";
import { formatCurrency } from "@/utils/format";
import type { Campaign } from "@/types/content";

/** `onDonate` scrolls within the donation page; without it the button links to /donations. */
export const CampaignCard = memo(function CampaignCard({ campaign, onDonate }: { campaign: Campaign; onDonate?: () => void }) {
  const { t, language } = useLanguage();
  const c = t.home.campaigns;
  const title = campaign.title[language];
  return (
    <Card interactive className="flex h-full w-full flex-col">
      <LazyImage src={campaign.image} alt={title} aspect="aspect-[16/10]" sizes="(min-width:768px) 33vw, 100vw" />
      <div className="flex flex-1 flex-col gap-4 p-6">
        {campaign.isSample && <Badge tone="gold" className="self-start">{c.sample}</Badge>}
        <h3 className="text-h3 text-forest">{title}</h3>
        <p className="flex-1 text-ink/75">{campaign.description[language]}</p>
        <ProgressBar value={campaign.raised} max={campaign.goal} label={`${c.progress}: ${title}`} />
        <dl className="flex justify-between gap-4 text-sm">
          <div><dt className="text-ink/60">{c.raised}</dt><dd className="font-semibold text-forest">{formatCurrency(campaign.raised, language)}</dd></div>
          <div className="text-right"><dt className="text-ink/60">{c.goal}</dt><dd className="font-semibold text-forest">{formatCurrency(campaign.goal, language)}</dd></div>
        </dl>
        {onDonate ? <Button className="w-full" onClick={onDonate}>{t.nav.donateCta}</Button> : <Button to="/donations" className="w-full">{t.nav.donateCta}</Button>}
      </div>
    </Card>
  );
});
