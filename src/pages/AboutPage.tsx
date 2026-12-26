import { PageHero } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { AboutIntro, ChairmanMessage, Commitment, CoreValues, GoalsList, MissionVision, Timeline } from "@/components/about";
import { useLanguage } from "@/hooks/useLanguage";

export default function AboutPage() {
  const { t } = useLanguage();
  return (
    <>
      <Seo title={t.nav.about} description={t.about.description} path="/about" />
      <PageHero title={t.nav.about} description={t.about.description} />
      <ChairmanMessage />
      <AboutIntro />
      <MissionVision />
      <CoreValues />
      <GoalsList />
      <Timeline />
      <Commitment />
    </>
  );
}
