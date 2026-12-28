import { LazyImage, Reveal, Section, SectionHeading } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";

export function AboutIntro() {
  const { t } = useLanguage();
  const a = t.about;
  return (
    <Section labelledBy="intro-title">
      <div className="grid items-center gap-12 md:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-20">
        <Reveal>
          <SectionHeading id="intro-title" title={a.introTitle} />
          <div className="mt-6 max-w-prose space-y-5 text-lead text-ink/80">
            <p>{a.intro1}</p>
            <p>{a.intro2}</p>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <LazyImage src="/logo-256.png" srcSet="/logo-256.png 256w, /logo-512.png 512w" sizes="(min-width:768px) 320px, 224px" alt={t.brand.name} aspect="aspect-square" className="mx-auto w-full max-w-56 rounded-full md:max-w-80" />
        </Reveal>
      </div>
    </Section>
  );
}
