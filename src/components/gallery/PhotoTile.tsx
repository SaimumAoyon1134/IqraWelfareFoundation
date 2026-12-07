import { memo } from "react";
import { ZoomIn } from "lucide-react";
import { LazyImage } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";
import type { GalleryPhoto } from "@/types/content";

interface Props { photo: GalleryPhoto; masonry: boolean; onOpen: () => void }

export const PhotoTile = memo(function PhotoTile({ photo, masonry, onOpen }: Props) {
  const { t, language } = useLanguage();
  const alt = photo.alt[language];
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${t.galleryPage.open}: ${alt}`}
      className="group relative block w-full overflow-hidden rounded-2xl bg-mist text-left shadow-soft"
    >
      <LazyImage
        src={photo.src}
        srcSet={photo.srcSet}
        sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw"
        alt={alt}
        {...(masonry ? { ratio: photo.width / photo.height } : { aspect: "aspect-[4/3]" })}
        imgClassName="group-hover:scale-105 group-focus-visible:scale-105"
      />
      <span aria-hidden className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-forest opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
        <ZoomIn className="h-4 w-4" />
      </span>
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-forest-dark/90 to-transparent p-4 pt-10 text-sm font-semibold text-white transition-transform duration-300 group-hover:translate-y-0 group-focus-visible:translate-y-0 motion-reduce:transition-none">
        {t.galleryPage.categories[photo.category]}
      </span>
    </button>
  );
});
