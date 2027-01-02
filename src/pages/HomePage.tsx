import { ChairmanMessage } from "@/components/about/ChairmanMessage";
import { Seo } from "@/components/common/Seo";
import {
  AboutPreview, ActivitiesPreview, CallToAction,
  GalleryPreview, HeroSection, MembersPreview, NewsPreview,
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
      <MembersPreview />
      <NewsPreview />
      <GalleryPreview />
      <CallToAction />
    </>
  );
}
