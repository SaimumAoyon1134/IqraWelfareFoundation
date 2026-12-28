import { Heart } from "lucide-react";
import { Button, Container, Reveal } from "@/components/common";
import { GeometricPattern } from "@/components/quran/GeometricPattern";
import { useLanguage } from "@/hooks/useLanguage";

export function CallToAction() {
  const { t } = useLanguage();
  const c = t.home.cta;
  return (
    <section aria-labelledby="cta-title" className="relative isolate overflow-hidden bg-forest py-16 text-white sm:py-20 lg:py-28">
      <div aria-hidden className="absolute inset-0 -z-10 [mask-image:linear-gradient(to_left,black,transparent_65%)]">
        <GeometricPattern className="text-gold opacity-20" />
      </div>
      <Container>
        <Reveal>
          <h2 id="cta-title" className="text-h1 max-w-3xl">{c.title}</h2>
          <p className="text-lead mt-5 max-w-xl text-white/85">{c.text}</p>
          <div className="mt-9 flex flex-wrap gap-3 sm:gap-4">
            <Button to="/donations" variant="gold" size="lg" leftIcon={<Heart aria-hidden className="h-5 w-5" />}>{t.nav.donateCta}</Button>
            <Button to="/contact" variant="outline-light" size="lg">{c.volunteer}</Button>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
