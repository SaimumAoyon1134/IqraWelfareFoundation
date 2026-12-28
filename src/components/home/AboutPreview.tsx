import { Button, LazyImage, Reveal, Section, SectionHeading } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";

export function AboutPreview() {
  const { t } = useLanguage();
  const a = t.home.about;
  return (
    <Section labelledBy="about-title">
      <Reveal className="flex flex-col-reverse items-start gap-8 md:flex-row md:items-center md:justify-between md:gap-12">
        <SectionHeading id="about-title" title={a.title} description={a.text} />
        <LazyImage src="/logo-256.png" srcSet="/logo-256.png 1x, /logo-512.png 2x" alt={t.brand.name} aspect="aspect-square" className="w-32 shrink-0 rounded-full md:w-44 lg:w-52" />
      </Reveal>
      <Reveal className="mt-12 lg:mt-16">
        <dl className="grid gap-10 border-t border-forest/15 pt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20 lg:pt-14">
          <div>
            <dt className="font-semibold text-gold-deep">{a.visionTitle}</dt>
            <dd className="text-statement mt-3 text-forest">{a.vision}</dd>
          </div>
          <div>
            <dt className="font-semibold text-gold-deep">{a.missionTitle}</dt>
            <dd className="text-lead mt-3 max-w-prose text-ink/80">{a.mission}</dd>
          </div>
        </dl>
        <Button to="/about" variant="outline" className="mt-10">{a.cta}</Button>
      </Reveal>
    </Section>
  );
}
