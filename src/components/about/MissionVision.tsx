import { Eye, Target } from "lucide-react";
import { Reveal, Section } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";

export function MissionVision() {
  const { t } = useLanguage();
  const a = t.about;
  return (
    <Section tone="white" labelledBy="mission-title">
      <h2 id="mission-title" className="sr-only">{a.missionTitle} / {a.visionTitle}</h2>
      <Reveal>
        <div className="grid gap-6 lg:grid-cols-2">
           <article className="rounded-3xl bg-gold-soft p-8 sm:p-12">
            <Eye aria-hidden className="h-10 w-10 text-forest" />
            <h3 className="text-h3 mt-6 text-forest">{a.visionTitle}</h3>
            <p className="mt-4 font-display text-2xl font-semibold text-forest sm:text-3xl">{a.vision}</p>
          </article>
          <article className="rounded-3xl bg-forest p-8 text-white sm:p-12">
            <Target aria-hidden className="h-10 w-10 text-gold" />
            <h3 className="text-h3 mt-6">{a.missionTitle}</h3>
            <p className="mt-4 font-display text-3xl font-semibold sm:text-4xl">{a.mission}</p>
            <p className="mt-4 text-white/85">{a.missionText}</p>
          </article>
         
        </div>
      </Reveal>
    </Section>
  );
}
