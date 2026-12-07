import { LazyImage, Reveal, Section, SectionHeading } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";
import { placeholderImage } from "@/utils/placeholder";

const INTRO_IMAGE = placeholderImage(61, "green", 1000, 800);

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
          <LazyImage src={INTRO_IMAGE} alt={a.introTitle} aspect="aspect-[5/4]" className="rounded-3xl shadow-lift" sizes="(min-width:1024px) 45vw, 100vw" />
        </Reveal>
      </div>
    </Section>
  );
}
