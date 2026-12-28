import { ChairmanMessage } from "@/components/about/ChairmanMessage";
import { Seo } from "@/components/common/Seo";
import {
  AboutPreview, ActivitiesPreview, CallToAction,
  GalleryPreview, HeroSection, ImpactStats, NewsPreview,
} from "@/components/home";

export default function HomePage() {
  return (
    <>
      <Seo />
      <HeroSection />
      <ChairmanMessage />
      <AboutPreview />
      {/* <ImpactStats /> */}
      <ActivitiesPreview />
      {/* <FeaturedCampaigns /> */}
      <NewsPreview />
      <GalleryPreview />
      <CallToAction />
    </>
  );
}
