import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { AsyncContent, Button, EmptyState, PageHero, RevealItem, RevealList, Section, SectionHeading, SkeletonGrid } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import {
  CampaignCard, DonationCalculator, DonationFaq, DonationPurposes, DonationSteps, PaymentMethods, Transparency, WhyDonate,
} from "@/components/donations";
import { useDonation } from "@/context/DonationContext";
import { useLanguage } from "@/hooks/useLanguage";

const scrollToDonate = () => document.getElementById("donate")?.scrollIntoView();

export default function DonationPage() {
  const { t } = useLanguage();
  const d = t.donatePage;
  const { campaigns, loading, error, reload } = useDonation();
  const [campaignId, setCampaignId] = useState("");
  return (
    <>
      <Seo title={t.nav.donate} description={d.description} path="/donations" />
      <PageHero title={t.nav.donate} description={d.description} />

      <div className="bg-gold-soft">
        <div className="mx-auto flex max-w-7xl items-start gap-4 px-5 py-4 sm:px-8 lg:px-12">
          <ShieldCheck aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
          <p className="text-ink"><strong className="font-semibold">{d.noticeTitle}.</strong> {d.notice}</p>
        </div>
      </div>

      <WhyDonate />
      <DonationPurposes />

      <Section tone="mist" labelledBy="dcampaigns-title">
        <SectionHeading id="dcampaigns-title" title={d.campaignsTitle} description={d.campaignsText} />
        <div className="mt-10 lg:mt-14">
          <AsyncContent loading={loading} error={error} onRetry={reload} skeleton={<SkeletonGrid />}>
            {campaigns.length === 0 ? (
              <EmptyState />
            ) : (
              <RevealList className="grid gap-6 md:grid-cols-3">
                {campaigns.map((c) => (
                  <RevealItem key={c.id} className="flex">
                    <CampaignCard campaign={c} onDonate={() => { setCampaignId(c.id); scrollToDonate(); }} />
                  </RevealItem>
                ))}
              </RevealList>
            )}
          </AsyncContent>
        </div>
      </Section>

      <DonationCalculator campaignId={campaignId} onCampaignChange={setCampaignId} />
      <PaymentMethods />
      <DonationSteps />
      <Transparency />
      <DonationFaq />

      <Section tone="forest">
        <div className="text-center">
          <h2 className="text-h2">{d.helpTitle}</h2>
          <p className="text-lead mt-4 text-white/85">{d.helpText}</p>
          <Button to="/contact" variant="gold" size="lg" className="mt-8">{t.nav.contact}</Button>
        </div>
      </Section>
    </>
  );
}
