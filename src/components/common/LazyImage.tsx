import { memo, useState } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/utils/cn";
import { useLanguage } from "@/hooks/useLanguage";
import { placeholderImage } from "@/utils/placeholder";

const seedFrom = (text: string): number => [...text].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 9973, 7);

interface Props {
  /** null/undefined shows an on-brand placeholder instead of a broken image */
  src?: string | null;
  alt: string;
  /** Tailwind aspect class that reserves space and prevents layout shift, e.g. "aspect-[16/10]" */
  aspect?: string;
  /** Exact width/height ratio (e.g. 800/1100). Overrides `aspect`. */
  ratio?: number;
  /** Set true for the LCP image (hero): loads eagerly with high fetch priority. */
  priority?: boolean;
  srcSet?: string;
  sizes?: string;
  /** Modern formats tried first, e.g. [{ type: "image/avif", srcSet: "a-600.avif 600w, a-1200.avif 1200w" }, { type: "image/webp", ... }] */
  sources?: { type: string; srcSet: string }[];
  className?: string;
  imgClassName?: string;
}

/** Lazy image with reserved space, shimmer placeholder, fade-in, AVIF/WebP via <picture>, and a graceful error state. */
export const LazyImage = memo(function LazyImage({ src, alt, aspect = "aspect-[4/3]", ratio, priority, srcSet, sizes, sources, className, imgClassName }: Props) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const { t } = useLanguage();

  const finalSrc = src || placeholderImage(seedFrom(alt), "mist");
  const img = (
    <img
      src={finalSrc}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={cn("h-full w-full object-cover transition-[opacity,scale] duration-700 ease-out", loaded ? "opacity-100" : "opacity-0", imgClassName)}
    />
  );

  return (
    <div className={cn("relative overflow-hidden bg-mist", !ratio && aspect, className)} style={ratio ? { aspectRatio: String(ratio) } : undefined}>
      {!loaded && !failed && <div aria-hidden className="absolute inset-0 animate-pulse bg-forest/10" />}
      {failed ? (
        <div role="img" aria-label={alt} className="absolute inset-0 grid place-content-center gap-2 text-center text-sm text-forest/60">
          <ImageOff aria-hidden className="mx-auto h-6 w-6" />
          {t.common.imageUnavailable}
        </div>
      ) : sources && sources.length > 0 ? (
        <picture>
          {sources.map((s) => <source key={s.type} type={s.type} srcSet={s.srcSet} sizes={sizes} />)}
          {img}
        </picture>
      ) : (
        img
      )}
    </div>
  );
});
