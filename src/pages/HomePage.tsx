import { Seo } from "@/components/common/Seo";
import {
  AboutPreview, ActivitiesPreview, CallToAction, FeaturedCampaigns,
  GalleryPreview, HeroSection, ImpactStats, NewsPreview,
} from "@/components/home";

export default function HomePage() {
  return (
    <>
      <Seo />
      <HeroSection />
      <AboutPreview />
      <ImpactStats />
      <ActivitiesPreview />
      {/* <FeaturedCampaigns /> */}
      <NewsPreview />
      <GalleryPreview />
      <CallToAction />
    </>
  );
}
