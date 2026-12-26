import { useEffect, useRef } from "react";
import { Button, Container } from "@/components/common";
import { AyahCarousel } from "@/components/quran";
import { heroSrc } from "@/data/media";
import { useApp } from "@/hooks/useApp";
import { useLanguage } from "@/hooks/useLanguage";
import { gsap } from "@/utils/gsap";

/**
 * Hero. Animated entirely by GSAP (word-mask headline, staggered fade, background parallax);
 * no Framer Motion on these elements (the verse carousel beside them runs on Framer Motion, and GSAP never touches it). Words are split on spaces only, so Bangla conjuncts never break.
 */
export function HeroSection() {
  const { t, language } = useLanguage();
  const { ready } = useApp();
  const rootRef = useRef<HTMLElement>(null);
  const words = t.home.heroTitle.split(" ");

  useEffect(() => {
    if (!ready || !rootRef.current) return;
    const mm = gsap.matchMedia();
    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        gsap.from(".hero-word", { yPercent: 115, duration: 1, ease: "power4.out", stagger: 0.08, delay: 0.1 });
        gsap.from(".hero-fade", { y: 24, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.14, delay: 0.5 });
        gsap.fromTo(
          ".hero-bg",
          { yPercent: -8 },
          { yPercent: 8, ease: "none", scrollTrigger: { trigger: rootRef.current, start: "top top", end: "bottom top", scrub: true } },
        );
      },
      rootRef.current,
    );
    return () => mm.revert();
  }, [ready, language]);

  return (
    <section ref={rootRef} aria-labelledby="hero-title" className="relative isolate flex min-h-svh items-end overflow-hidden md:items-center bg-forest-dark text-white">
      <div aria-hidden className="absolute inset-0 -z-10">
        <img src={heroSrc} alt="" fetchPriority="high" decoding="async" className="hero-bg absolute left-0 top-[-12.5%] h-[125%] w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-dark via-forest-dark/60 to-forest-dark/30" />
      </div>

      <Container className="grid items-center gap-12 pb-16 pt-32 md:grid-cols-2 md:gap-8 md:pt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] lg:gap-14">
        <div>
          <div className="hero-fade border-l-4 border-gold pl-4">
            <p className="font-semibold text-white/90">{t.brand.name}</p>
            <p className="font-display text-xl text-gold">{t.brand.tagline}</p>
          </div>

          <h1 id="hero-title" className="text-h1 mt-8 max-w-4xl md:max-xl:text-[clamp(2.25rem,5vw,3.5rem)]">
            {words.map((w, i) => (
              <span key={`${language}-${i}`}>
                <span className="inline-block overflow-hidden py-[0.12em] align-bottom">
                  <span className="hero-word inline-block">{w}</span>
                </span>
                {i < words.length - 1 && " "}
              </span>
            ))}
          </h1>

          <p className="hero-fade text-lead mt-6 max-w-xl text-white/85">{t.home.heroText}</p>

          <div className="hero-fade mt-10 flex flex-wrap gap-4">
            <Button to="/donations" variant="gold" size="lg">{t.nav.donateCta}</Button>
            <Button to="/activities" variant="outline-light" size="lg">{t.home.exploreCta}</Button>
          </div>
        </div>

        <AyahCarousel />
      </Container>
    </section>
  );
}
