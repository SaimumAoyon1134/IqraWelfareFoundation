import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useLanguage } from "@/hooks/useLanguage";
import { useScrollLock } from "@/hooks/useScrollLock";
import { formatNumber } from "@/utils/format";
import type { GalleryPhoto } from "@/types/content";

interface Props {
  photos: GalleryPhoto[];
  /** Index of the open photo, or null when closed */
  index: number | null;
  onClose: () => void;
  onChange: (index: number) => void;
}

/** Full-screen viewer: arrow keys, swipe, Esc, focus trap, neighbour preloading. */
export function Lightbox({ photos, index, onClose, onChange }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const { t, language } = useLanguage();
  const open = index !== null;
  const total = photos.length;
  useFocusTrap(ref, open, onClose);
  useScrollLock(open);

  const go = useCallback(
    (d: number) => { if (index !== null && total > 0) onChange((index + d + total) % total); },
    [index, total, onChange],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, go]);

  useEffect(() => {
    if (index === null) return;
    [1, -1].forEach((d) => {
      const p = photos[(index + d + total) % total];
      if (p) new Image().src = p.src;
    });
  }, [index, photos, total]);

  const photo = index !== null ? photos[index] : undefined;
  const g = t.galleryPage;

  return createPortal(
    <AnimatePresence>
      {open && photo && (
        <motion.div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label={photo.alt[language]}
          tabIndex={-1}
          className="fixed inset-0 z-50 flex flex-col bg-forest-dark/95 text-white outline-none backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
        >
          <div className="flex items-center justify-between p-4">
            <p aria-live="polite" className="font-semibold">{formatNumber((index ?? 0) + 1, language)} / {formatNumber(total, language)}</p>
            <button type="button" onClick={onClose} aria-label={g.closeViewer} className="grid h-11 w-11 place-items-center rounded-full bg-white/10 hover:bg-white/25">
              <X aria-hidden className="h-6 w-6" />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16">
            <motion.img
              key={photo.id}
              src={photo.src}
              srcSet={photo.srcSet}
              sizes="100vw"
              alt={photo.alt[language]}
              className="max-h-full max-w-full rounded-xl object-contain shadow-lift"
              initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.25 }}
              drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.25}
              onDragEnd={(_, info) => { if (info.offset.x < -80) go(1); else if (info.offset.x > 80) go(-1); }}
            />
            {total > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} aria-label={g.prev} className="absolute left-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/25 sm:left-4">
                  <ChevronLeft aria-hidden className="h-7 w-7" />
                </button>
                <button type="button" onClick={() => go(1)} aria-label={g.next} className="absolute right-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/25 sm:right-4">
                  <ChevronRight aria-hidden className="h-7 w-7" />
                </button>
              </>
            )}
          </div>

          <p className="p-4 text-center text-white/85">{photo.alt[language]} · {g.categories[photo.category]}</p>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
