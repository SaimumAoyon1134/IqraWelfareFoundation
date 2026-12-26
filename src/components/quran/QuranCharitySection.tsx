import { BookOpen, Heart } from "lucide-react";
import { motion } from "framer-motion";
import { Button, Container, Reveal, SectionHeading } from "@/components/common";
import { QURAN_AYAT, QURAN_CHARITY } from "@/data/quranAyat";
import { DONATE_ITEM } from "@/data/site";
import { AyahCard } from "./AyahCard";
import { GeometricPattern } from "./GeometricPattern";
import { StarMedallion } from "./StarMedallion";

const ease = [0.22, 1, 0.36, 1] as const;

/** Slow one-time bloom behind the intro and the closing. */
function PatternBackdrop() {
  return (
    <motion.div
      aria-hidden
      className="absolute inset-0 -z-10"
      initial={{ opacity: 0, scale: 1.08 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.6, ease }}
    >
      <GeometricPattern className="text-gold opacity-25" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--color-forest-dark)_15%,transparent_75%)]" />
    </motion.div>
  );
}

/** Seven verses on charity. Content lives in src/data/quranAyat.ts and is Bangla in both site languages. */
export function QuranCharitySection() {
  const { title, subtitle, translationLabel, closing } = QURAN_CHARITY;
  return (
    <section lang="bn" aria-labelledby="quran-title" className="bg-paper leading-[1.8]">
      <div className="relative isolate overflow-hidden bg-forest-dark py-20 text-white sm:py-28">
        <PatternBackdrop />
        <Container>
          <motion.div
            className="mb-8 flex justify-center"
            initial={{ opacity: 0, scale: 0.7, rotate: -45 }}
            whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease }}
          >
            <StarMedallion className="h-20 w-20"><BookOpen aria-hidden className="h-7 w-7 text-gold" /></StarMedallion>
          </motion.div>
          <Reveal delay={0.15}>
            <SectionHeading id="quran-title" align="center" tone="light" title={title} description={subtitle} className="max-w-4xl text-balance [&_h2]:!leading-[1.35] [&_h2]:tracking-normal" />
          </Reveal>
        </Container>
      </div>

      <Container className="py-16 sm:py-24">
        <ol className="space-y-10 sm:space-y-14">
          {QURAN_AYAT.map((ayah, i) => (
            <li key={ayah.id}><AyahCard ayah={ayah} translationLabel={translationLabel} flip={i % 2 === 1} /></li>
          ))}
        </ol>
      </Container>

      <div className="relative isolate overflow-hidden bg-forest-dark py-20 text-center text-white sm:py-28">
        <PatternBackdrop />
        <Container>
          <Reveal>
            <SectionHeading as="h3" align="center" tone="light" title={closing.title} description={closing.text} className="max-w-3xl text-balance [&_h3]:!leading-[1.35] [&_h3]:tracking-normal" />
          </Reveal>
          <Reveal delay={0.15} className="mt-10">
            <Button to={DONATE_ITEM.path} variant="gold" size="lg" className="group" leftIcon={<Heart aria-hidden className="h-5 w-5 transition-transform duration-300 group-hover:scale-125 motion-reduce:transform-none" />}>
              {closing.cta}
            </Button>
          </Reveal>
        </Container>
      </div>
    </section>
  );
}
