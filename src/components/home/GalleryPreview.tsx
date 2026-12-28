import { AsyncContent, Button, EmptyState, LazyImage, RevealItem, RevealList, Section, SectionHeading, SkeletonTiles } from "@/components/common";
import { useGallery } from "@/context/GalleryContext";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/utils/cn";

export function GalleryPreview() {
  const { t, language } = useLanguage();
  const { photos, loading, error, reload } = useGallery();
  const g = t.home.gallery;
  return (
    <Section tone="white" labelledBy="gallery-title">
      <SectionHeading id="gallery-title" title={g.title} description={g.text} action={<Button to="/gallery" variant="outline">{g.view}</Button>} />
      <div className="mt-10 lg:mt-14">
        <AsyncContent loading={loading} error={error} onRetry={reload} skeleton={<SkeletonTiles count={5} />}>
          {photos.length === 0 ? (
            <EmptyState />
          ) : (
            <RevealList className="grid grid-cols-2 gap-2 sm:gap-3 md:auto-rows-[14rem] md:grid-cols-4 lg:auto-rows-[17rem]">
              {photos.slice(0, 5).map((img, i) => (
                <RevealItem key={img.id} className={cn("group overflow-hidden rounded-2xl", i === 0 && "col-span-2 md:row-span-2")}>
                  <LazyImage src={img.src} srcSet={img.srcSet} sizes={i === 0 ? "(min-width:768px) 50vw, 100vw" : "(min-width:768px) 25vw, 50vw"} alt={img.alt[language]} aspect={i === 0 ? "aspect-[4/3] md:aspect-auto" : "aspect-square md:aspect-auto"} className="h-full" imgClassName="group-hover:scale-[1.03]" />
                </RevealItem>
              ))}
            </RevealList>
          )}
        </AsyncContent>
      </div>
    </Section>
  );
}
