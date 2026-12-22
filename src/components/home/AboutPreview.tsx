import {
  Button,
  LazyImage,
  Reveal,
  Section,
  SectionHeading,
} from "@/components/common";
import aboutSrc from "@/data/image/general/logo.png";
import { useLanguage } from "@/hooks/useLanguage";

export function AboutPreview() {
  const { t } = useLanguage();
  const a = t.home.about;
  return (
    <Section labelledBy="about-title">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <LazyImage
            src={aboutSrc}
            alt={a.title}
            className="mx-auto max-w-md w-60  lg:h-150 lg:w-150 h-60 rounded-full shadow-lift lg:max-w-none"
          />
        </Reveal>
        <Reveal delay={0.1}>
          <SectionHeading
            id="about-title"
            title={a.title}
            description={a.text}
          />
          <dl className="mt-8 space-y-6">
            <div className="border-l-4 border-gold pl-5">
              <dt className="font-display text-xl font-semibold text-forest">
                {a.visionTitle}
              </dt>
              <dd className="mt-1 text-ink/80">{a.vision}</dd>
            </div>
            <div className="border-l-4 border-gold pl-5">
              <dt className="font-display text-xl font-semibold text-forest">
                {a.missionTitle}
              </dt>
              <dd className="mt-1 text-ink/80">{a.mission}</dd>
            </div>
          </dl>
          <Button to="/about" variant="outline" className="mt-10">
            {a.cta}
          </Button>
        </Reveal>
      </div>
    </Section>
  );
}
