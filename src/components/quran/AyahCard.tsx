import { memo, useRef } from "react";
import { BookOpen } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform, type Variants } from "framer-motion";
import type { QuranAyah } from "@/data/quranAyat";
import { cn } from "@/utils/cn";
import { formatNumber } from "@/utils/format";
import { AyahText } from "./AyahText";
import { GeometricPattern } from "./GeometricPattern";
import { StarMedallion } from "./StarMedallion";
import { ILLUSTRATIONS } from "./illustrations";

const ease = [0.22, 1, 0.36, 1] as const;
/** The card only fades. It never moves, so the Arabic inside it stays still; the parts around the verse slide up. */
const card: Variants = { hidden: { opacity: 0 }, shown: { opacity: 1, transition: { duration: 0.6, ease, staggerChildren: 0.12 } } };
const rise: Variants = { hidden: { opacity: 0, y: 24 }, shown: { opacity: 1, y: 0, transition: { duration: 0.7, ease } } };

export const AyahCard = memo(function AyahCard({ ayah, translationLabel, flip }: { ayah: QuranAyah; translationLabel: string; flip: boolean }) {
  const Illustration = ILLUSTRATIONS[ayah.illustration];
  const panelRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: panelRef, offset: ["start end", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [14, -14]);
  const titleId = `ayah-${ayah.id}`;

  return (
    <motion.article
      aria-labelledby={titleId}
      variants={card}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: "-80px" }}
      className={cn(
        "group grid overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-gold/25 transition-shadow duration-500 hover:shadow-lift hover:ring-gold/60",
        flip ? "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]" : "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]",
      )}
    >
      <div
        ref={panelRef}
        className={cn(
          "relative grid place-items-center overflow-hidden px-6 py-8 lg:px-8 lg:py-12",
          flip ? "bg-gold-soft lg:order-2" : "bg-forest-dark",
        )}
      >
        <GeometricPattern className={flip ? "text-gold opacity-25" : "text-gold opacity-15"} />
        <motion.div style={{ y: drift }} className="relative w-full max-w-56 sm:max-w-64 lg:max-w-80">
          <div className="transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transform-none">
            <Illustration />
          </div>
        </motion.div>
      </div>

      <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
        <motion.header variants={rise} className="flex items-center gap-4">
          <StarMedallion>{formatNumber(ayah.number, "bn")}</StarMedallion>
          <div>
            <h3 id={titleId} className="text-h3 !leading-snug text-forest">{ayah.title}</h3>
            <p className="mt-1 flex items-center gap-2 font-semibold text-ink/70">
              <BookOpen aria-hidden className="h-4 w-4 shrink-0 text-forest" />
              {ayah.surah}: {ayah.ayah}
            </p>
          </div>
        </motion.header>

        <AyahText arabic={ayah.arabic} className="my-7 rounded-2xl bg-paper px-5 py-4 text-forest-dark ring-1 ring-gold/20 sm:px-7" />

        <motion.div variants={rise} className="border-l-2 border-gold pl-5">
          <p className="text-sm font-semibold text-forest">{translationLabel}</p>
          <p className="mt-1 text-lead !leading-[1.85] text-ink/85">{ayah.translation}</p>
        </motion.div>
      </div>
    </motion.article>
  );
});
