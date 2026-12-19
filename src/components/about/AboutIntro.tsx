import { LazyImage, Reveal, Section, SectionHeading } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";

import INTRO_IMAGE  from "/Users/saimumislam/Downloads/iqra-welfare-foundation foundation/src/data/image/general/logo.png";

export function AboutIntro() {
  const { t } = useLanguage();
  const a = t.about;
  return (
    <Section labelledBy="intro-title">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <SectionHeading id="intro-title" title={a.introTitle} />
          <div className="mt-8 max-w-xl space-y-5 text-lead text-ink/80">
            <p>{a.intro1}</p>
            <p>{a.intro2}</p>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <LazyImage src={INTRO_IMAGE} alt={a.introTitle} aspect="aspect-[5/4]" className="rounded-full md:w-80 lg:h-150 lg:w-150 md:h-80 rounded-full shadow-lift" />
        </Reveal>
      </div>
    </Section>
  );
}
