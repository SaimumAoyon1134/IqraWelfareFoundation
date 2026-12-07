import { useCallback, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Columns3, LayoutGrid } from "lucide-react";
import { AsyncContent, Badge, EmptyState, FilterChips, PageHero, Section, SkeletonTiles } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { GalleryTabs, Lightbox, PhotoTile } from "@/components/gallery";
import { useGallery } from "@/context/GalleryContext";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/utils/cn";
import type { PhotoCategory } from "@/types/content";

type Filter = "all" | PhotoCategory;
type Layout = "grid" | "masonry";
const CATEGORIES: PhotoCategory[] = ["relief", "education", "community", "events"];

export default function GalleryPage() {
  const { t } = useLanguage();
  const g = t.galleryPage;
  const { photos: allPhotos, loading, error, reload } = useGallery();
  const [category, setCategory] = useState<Filter>("all");
  const [layout, setLayout] = useState<Layout>("masonry");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const photos = useMemo(() => (category === "all" ? allPhotos : allPhotos.filter((p) => p.category === category)), [allPhotos, category]);
  const close = useCallback(() => setOpenIndex(null), []);
  const masonry = layout === "masonry";
  const hasSamples = allPhotos.some((p) => p.isSample);

  const layouts = [
    { value: "grid" as const, label: g.grid, Icon: LayoutGrid },
    { value: "masonry" as const, label: g.masonry, Icon: Columns3 },
  ];

  return (
    <>
      <Seo title={t.nav.photos} description={g.photosDescription} path="/gallery" />
      <PageHero title={t.nav.photos} description={g.photosDescription} />

      <Section>
        <GalleryTabs />

        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <FilterChips
            label={g.filterLabel}
            value={category}
            onChange={setCategory}
            options={[{ value: "all", label: g.all }, ...CATEGORIES.map((c) => ({ value: c, label: g.categories[c] }))]}
          />
          <div role="group" aria-label={g.layoutLabel} className="inline-flex gap-1 self-start rounded-full bg-white p-1 ring-1 ring-forest/15">
            {layouts.map(({ value, label, Icon }) => (
              <button
                key={value}
                type="button"
                aria-pressed={layout === value}
                onClick={() => setLayout(value)}
                className={cn("inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors", layout === value ? "bg-forest text-white" : "text-forest hover:bg-mist")}
              >
                <Icon aria-hidden className="h-4 w-4" />{label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <p role="status" aria-live="polite" className="text-sm text-ink/65">{g.results.replace("{count}", String(photos.length))}</p>
          {hasSamples && <Badge tone="gold">{g.sampleNote}</Badge>}
        </div>

        <div className="mt-6">
          <AsyncContent loading={loading} error={error} onRetry={reload} skeleton={<SkeletonTiles />}>
          {photos.length === 0 ? (
            <EmptyState />
          ) : (
            // Keyed so the entrance animation replays when the filter or layout changes.
            <motion.ul
              key={`${category}-${layout}`}
              className={masonry ? "columns-2 gap-3 md:columns-3 lg:columns-4" : "grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4"}
            >
              {photos.map((p, i) => (
                <motion.li
                  key={p.id}
                  className={masonry ? "mb-3 break-inside-avoid" : undefined}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: Math.min(i, 12) * 0.03, ease: "easeOut" }}
                >
                  <PhotoTile photo={p} masonry={masonry} onOpen={() => setOpenIndex(i)} />
                </motion.li>
              ))}
            </motion.ul>
          )}
          </AsyncContent>
        </div>
      </Section>

      <Lightbox photos={photos} index={openIndex} onClose={close} onChange={setOpenIndex} />
    </>
  );
}
