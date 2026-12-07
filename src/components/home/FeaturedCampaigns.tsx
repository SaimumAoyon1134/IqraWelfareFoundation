import { AsyncContent, Reveal, Section, SectionHeading, SkeletonGrid } from "@/components/common";
import { CampaignCard } from "@/components/donations/CampaignCard";
import { useDonation } from "@/context/DonationContext";
import { useLanguage } from "@/hooks/useLanguage";

export function FeaturedCampaigns() {
  const { t } = useLanguage();
  const { campaigns, loading, error, reload } = useDonation();
  const c = t.home.campaigns;
  return (
    <Section tone="mist" labelledBy="campaigns-title">
      <Reveal><SectionHeading id="campaigns-title" title={c.title} description={c.text} /></Reveal>
      <div className="mt-12">
        <AsyncContent loading={loading} error={error} onRetry={reload} skeleton={<SkeletonGrid />}>
          <Reveal>
            <ul className="grid gap-6 md:grid-cols-3">
              {campaigns.map((item) => <li key={item.id} className="flex"><CampaignCard campaign={item} /></li>)}
            </ul>
          </Reveal>
        </AsyncContent>
      </div>
    </Section>
  );
}
