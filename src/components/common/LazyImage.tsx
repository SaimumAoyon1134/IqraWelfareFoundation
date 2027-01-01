import { memo, useState } from "react";
import { cn } from "@/utils/cn";

interface Props {
  /** null/undefined, or a picture that fails to load, shows the logo instead */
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

/** Lazy image with reserved space, shimmer placeholder, fade-in, AVIF/WebP via <picture>, and the logo when there is no picture. */
export const LazyImage = memo(function LazyImage({ src, alt, aspect = "aspect-[4/3]", ratio, priority, srcSet, sizes, sources, className, imgClassName }: Props) {
  const [loaded, setLoaded] = useState(false);
  const [failedSrc, setFailedSrc] = useState<string | null>(null); // the address, so a new picture gets its own chance
  const noPicture = !src || failedSrc === src;

  const img = (
    <img
      src={src ?? undefined}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={() => setFailedSrc(src ?? null)}
      className={cn("h-full w-full object-cover transition-[opacity,scale] duration-700 ease-out", loaded ? "opacity-100" : "opacity-0", imgClassName)}
    />
  );

  return (
    <div className={cn("relative overflow-hidden bg-mist", !ratio && aspect, className)} style={ratio ? { aspectRatio: String(ratio) } : undefined}>
      {!loaded && !noPicture && <div aria-hidden className="absolute inset-0 animate-pulse bg-forest/10" />}
      {noPicture ? (
        // Decorative: the title is always beside it, and the logo says nothing about the item.
        <img src="/logo-256.png" alt="" width={256} height={256} decoding="async" className="absolute inset-0 m-auto h-[64%] max-h-56 w-[64%] object-contain" />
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
