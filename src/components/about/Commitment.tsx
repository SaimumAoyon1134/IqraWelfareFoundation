import { Heart } from "lucide-react";
import { Button, Reveal, Section } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";

export function Commitment() {
  const { t } = useLanguage();
  const a = t.about;
  return (
    <Section tone="mist" labelledBy="commitment-title">
      <Reveal>
        <div className="rounded-3xl border-2 border-gold bg-white px-6 py-14 text-center sm:px-12 sm:py-20">
          <h2 id="commitment-title" className="text-h2 mx-auto max-w-2xl text-forest">{a.commitmentTitle}</h2>
          <p className="text-lead mx-auto mt-5 max-w-2xl text-ink/80">{a.commitmentText}</p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Button to="/donations" leftIcon={<Heart aria-hidden className="h-5 w-5" />}>{t.nav.donateCta}</Button>
            <Button to="/contact" variant="outline">{t.nav.contact}</Button>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
