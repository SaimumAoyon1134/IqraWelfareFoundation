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
        <div className="grid overflow-hidden rounded-3xl lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <article className="bg-gold-soft p-7 sm:p-12 lg:p-14">
            <h3 className="flex items-center gap-3 font-semibold text-forest"><Eye aria-hidden className="h-6 w-6" />{a.visionTitle}</h3>
            <p className="text-statement mt-6 text-forest">{a.vision}</p>
          </article>
          <article className="bg-forest p-7 text-white sm:p-12 lg:p-14">
            <h3 className="flex items-center gap-3 font-semibold"><Target aria-hidden className="h-6 w-6 text-gold" />{a.missionTitle}</h3>
            <p className="text-h2 mt-6">{a.mission}</p>
            <p className="mt-5 max-w-prose leading-relaxed text-white/85">{a.missionText}</p>
          </article>
        </div>
      </Reveal>
    </Section>
  );
}
