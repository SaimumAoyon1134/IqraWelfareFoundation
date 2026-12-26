import { useEffect, useRef, useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { QURAN_AYAT, QURAN_CHARITY } from "@/data/quranAyat";
import { useApp } from "@/hooks/useApp";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/utils/cn";
import { AyahText } from "./AyahText";
import { GeometricPattern } from "./GeometricPattern";
import { ILLUSTRATIONS } from "./illustrations";

const COUNT = QURAN_AYAT.length;
const SWIPE = 50;
/** Longer verses stay longer: about 11 to 21 seconds. */
const readingTime = (index: number) => {
  const a = QURAN_AYAT[index];
  return a ? Math.min(21, 6 + (a.arabic.length + a.translation.length) * 0.036) : 12;
};
const control = "grid h-9 w-9 place-items-center rounded-full text-white ring-1 ring-white/30 transition-colors hover:bg-gold hover:text-forest-dark hover:ring-gold";

/**
 * The verses one at a time, for the hero. Verses only cross-fade, so the Arabic never moves. All of them share one
 * grid cell: the card is always as tall as the longest and the page never jumps. Rotation waits while the visitor
 * points at or tabs into the card, or it is off screen, and never starts by itself for reduced motion.
 */
export function AyahCarousel({ className }: { className?: string }) {
  const { t } = useLanguage();
  const { ready } = useApp();
  const l = t.home.ayat;
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const inView = useInView(rootRef, { amount: 0.3 });
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState<boolean | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const stopped = paused ?? Boolean(reduced);
  const running = ready && inView && !stopped && !hovered && !focused;
  const seconds = readingTime(active);
  const go = (step: number) => setActive((i) => (i + step + COUNT) % COUNT);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setActive((i) => (i + 1) % COUNT), seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [running, active, seconds]);

  return (
    <motion.section
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label={QURAN_CHARITY.title}
      className={cn("relative isolate touch-pan-y overflow-hidden rounded-3xl bg-forest-dark/85 text-white shadow-lift ring-1 ring-gold/50 backdrop-blur-sm", className)}
      initial={{ opacity: 0 }}
      animate={{ opacity: ready ? 1 : 0 }}
      transition={{ duration: 1, delay: 0.7 }}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
      onBlur={() => setFocused(false)}
      onPanEnd={(e, { offset }) => {
        if ((e as PointerEvent).pointerType === "mouse") return; // a mouse drag is selecting text
        if (Math.abs(offset.x) > SWIPE && Math.abs(offset.x) > Math.abs(offset.y)) go(offset.x < 0 ? 1 : -1);
      }}
    >
      <GeometricPattern className="-z-10 text-gold opacity-[.08]" />

      <div lang="bn" aria-live={running ? "off" : "polite"} className="grid leading-[1.8]">
        {QURAN_AYAT.map((ayah, i) => {
          const isActive = i === active;
          const Illustration = ILLUSTRATIONS[ayah.illustration];
          return (
            <article
              key={ayah.id}
              className={cn(
                "col-start-1 row-start-1 flex flex-col justify-center p-5 pb-3 transition-[opacity,visibility] lg:p-7 lg:pb-3",
                isActive ? "visible opacity-100 delay-400 duration-800" : "invisible opacity-0 duration-400",
              )}
            >
              <header className="flex items-center gap-4">
                {/* Mounted only while shown, so one scene animates at a time and it starts afresh each turn. */}
                <div className="aspect-[360/428] w-20 shrink-0 lg:w-24">{isActive && <Illustration />}</div>
                <div>
                  <h2 className="font-display text-lg font-semibold leading-snug text-white lg:text-xl">{ayah.title}</h2>
                  <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-gold">
                    <BookOpen aria-hidden className="h-4 w-4 shrink-0" />
                    {ayah.surah}: {ayah.ayah}
                  </p>
                </div>
              </header>
              <AyahText arabic={ayah.arabic} className="mt-3 !text-[1.375rem] !leading-[2] text-gold-soft lg:!text-[1.625rem]" />
              <p className="mt-3 border-l-2 border-gold pl-4 text-[.9375rem] leading-[1.75] text-white/90 lg:text-base lg:leading-[1.75]">{ayah.translation}</p>
            </article>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-5 pb-5 lg:px-7">
        <div className="flex">
          {QURAN_AYAT.map((ayah, i) => (
            <button key={ayah.id} type="button" lang="bn" aria-label={`${ayah.surah}: ${ayah.ayah}`} aria-current={i === active || undefined} onClick={() => setActive(i)} className="group/dot grid h-8 min-w-5 place-items-center">
              <span className={cn("relative block h-2 overflow-hidden rounded-full bg-white/35 transition-[width] duration-500 group-hover/dot:bg-white/70", i === active ? "w-8" : "w-2")}>
                {i === active && (
                  <motion.span
                    key={String(running)}
                    className="absolute inset-0 origin-left rounded-full bg-gold"
                    initial={{ scaleX: running ? 0 : 1 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: running ? seconds : 0, ease: "linear" }}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
        <div className="flex gap-1.5 lg:gap-2">
          <button type="button" aria-label={l.prev} onClick={() => go(-1)} className={control}><ChevronLeft aria-hidden className="h-5 w-5" /></button>
          <button type="button" aria-label={stopped ? l.play : l.pause} onClick={() => setPaused(!stopped)} className={control}>
            {stopped ? <Play aria-hidden className="h-4 w-4" /> : <Pause aria-hidden className="h-4 w-4" />}
          </button>
          <button type="button" aria-label={l.next} onClick={() => go(1)} className={control}><ChevronRight aria-hidden className="h-5 w-5" /></button>
        </div>
      </div>
    </motion.section>
  );
}
