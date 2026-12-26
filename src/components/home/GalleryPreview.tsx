import { AsyncContent, Button, LazyImage, Reveal, Section, SectionHeading, SkeletonTiles } from "@/components/common";
import { useGallery } from "@/context/GalleryContext";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/utils/cn";

export function GalleryPreview() {
  const { t, language } = useLanguage();
  const { photos, loading, error, reload } = useGallery();
  const g = t.home.gallery;
  return (
    <Section tone="white" labelledBy="gallery-title">
      <Reveal><SectionHeading id="gallery-title" title={g.title} description={g.text} /></Reveal>
      <div className="mt-12">
        <AsyncContent loading={loading} error={error} onRetry={reload} skeleton={<SkeletonTiles count={5} />}>
          <Reveal>
            <ul className="grid grid-cols-2 gap-3 md:auto-rows-[13rem] md:grid-cols-4">
              {photos.slice(0, 5).map((img, i) => (
                <li key={img.id} className={cn("group overflow-hidden rounded-2xl", i === 0 && "col-span-2 md:row-span-2")}>
                  <LazyImage src={img.src} srcSet={img.srcSet} alt={img.alt[language]} aspect="aspect-square md:aspect-auto" className="h-full" imgClassName="group-hover:scale-105" />
                </li>
              ))}
            </ul>
          </Reveal>
        </AsyncContent>
      </div>
      <div className="mt-12"><Button to="/gallery" variant="outline">{g.view}</Button></div>
    </Section>
  );
}
