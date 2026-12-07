import { useMemo, useState } from "react";
import { AsyncContent, EmptyState, FilterChips, PageHero, Reveal, Section, SkeletonGrid } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { GalleryTabs, VideoCard, VideoPlayerModal } from "@/components/gallery";
import { useGallery } from "@/context/GalleryContext";
import { useLanguage } from "@/hooks/useLanguage";
import type { GalleryVideo, VideoCategory } from "@/types/content";

type Filter = "all" | VideoCategory;
const CATEGORIES: VideoCategory[] = ["documentary", "activity", "event"];

export default function VideoGalleryPage() {
  const { t } = useLanguage();
  const g = t.galleryPage;
  const { videos: allVideos, loading, error, reload } = useGallery();
  const [category, setCategory] = useState<Filter>("all");
  const [active, setActive] = useState<GalleryVideo | null>(null);
  const videos = useMemo(() => (category === "all" ? allVideos : allVideos.filter((v) => v.category === category)), [allVideos, category]);

  return (
    <>
      <Seo title={t.nav.videos} description={g.videosDescription} path="/gallery/videos" />
      <PageHero title={t.nav.videos} description={g.videosDescription} />

      <Section>
        <GalleryTabs />
        <AsyncContent loading={loading} error={error} onRetry={reload} skeleton={<SkeletonGrid count={3} columns="sm:grid-cols-2 lg:grid-cols-3" />}>
          {allVideos.length === 0 ? (
            <EmptyState message={g.noVideos} />
          ) : (
            <>
              <FilterChips
                label={g.filterLabel}
                value={category}
                onChange={setCategory}
                options={[{ value: "all", label: g.all }, ...CATEGORIES.map((c) => ({ value: c, label: g.videoCategories[c] }))]}
              />
              <Reveal className="mt-8">
                {videos.length === 0 ? (
                  <EmptyState />
                ) : (
                  <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {videos.map((v) => <li key={v.id} className="flex"><VideoCard video={v} onPlay={() => setActive(v)} /></li>)}
                  </ul>
                )}
              </Reveal>
            </>
          )}
        </AsyncContent>
      </Section>

      <VideoPlayerModal video={active} onClose={() => setActive(null)} />
    </>
  );
}
