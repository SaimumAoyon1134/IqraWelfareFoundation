import { LazyImage, Reveal, Section, SectionHeading } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";

import INTRO_IMAGE  from "@/data/image/general/logo.png";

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
        <Reveal delay={0.1} className="flex mx-auto ">
          <LazyImage src={INTRO_IMAGE} alt={a.introTitle}  className=" w-60 lg:h-150 lg:w-150 h-60 rounded-full shadow-lift" />
        </Reveal>
      </div>
    </Section>
  );
}
