import { Heart } from "lucide-react";
import { Button, Reveal, Section } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";

export function CallToAction() {
  const { t } = useLanguage();
  const c = t.home.cta;
  return (
    <Section labelledBy="cta-title">
      <Reveal>
        <div className="rounded-3xl bg-forest px-6 py-14 text-center text-white sm:px-12 sm:py-20">
          <h2 id="cta-title" className="text-h2 mx-auto max-w-2xl">{c.title}</h2>
          <p className="text-lead mx-auto mt-5 max-w-xl text-white/85">{c.text}</p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Button to="/donations" variant="gold" size="lg" leftIcon={<Heart aria-hidden className="h-5 w-5" />}>{t.nav.donateCta}</Button>
            <Button to="/contact" variant="outline-light" size="lg">{c.volunteer}</Button>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
