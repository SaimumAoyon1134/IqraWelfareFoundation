import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Button, Container } from "@/components/common";
import { AyahCarousel } from "@/components/quran";
import { GeometricPattern } from "@/components/quran/GeometricPattern";
import { HERO_IMAGE } from "@/data/media";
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
    <section ref={rootRef} aria-labelledby="hero-title" className="relative isolate flex min-h-svh items-center overflow-hidden bg-forest-dark text-white">
      <div aria-hidden className="absolute inset-0 -z-10">
        {HERO_IMAGE ? (
          <>
            <img src={HERO_IMAGE} alt="" fetchPriority="high" decoding="async" className="hero-bg absolute left-0 top-[-12.5%] h-[125%] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-dark via-forest-dark/70 to-forest-dark/45" />
          </>
        ) : (
          // Until there is a hero photo: the foundation's star lattice, clear of the headline.
          <div className="hero-bg absolute left-0 top-[-12.5%] h-[125%] w-full [mask-image:linear-gradient(to_bottom_left,black_10%,transparent_65%)]">
            <GeometricPattern className="text-gold opacity-25" />
          </div>
        )}
      </div>

      {/* The fixed header (5rem) lies over the hero, so the section is a full 100svh and the top padding is 5rem more
          than the bottom: that centres the content in the space below the header. */}
      <Container className="grid items-center gap-12 pb-12 pt-32 md:grid-cols-2 md:gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] lg:gap-14">
        <div>
          <div className="hero-fade">
            <p className="font-semibold text-white/90">{t.brand.name}</p>
            <p className="mt-1 font-display text-xl font-medium text-gold sm:text-2xl">{t.brand.tagline}</p>
          </div>

          <h1 id="hero-title" className="text-h1 mt-6 max-w-4xl sm:mt-8 md:max-xl:text-[clamp(2.25rem,5vw,3.5rem)]">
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

          <div className="hero-fade mt-9 flex flex-wrap gap-3 sm:gap-4">
            <Button to="/donations" variant="gold" size="lg">{t.nav.donateCta}</Button>
            <Button to="/activities" variant="outline-light" size="lg">{t.home.exploreCta}</Button>
          </div>

          <div className="hero-fade mt-9 max-w-xl border-l-2 border-gold pl-5">
            <p className="text-white/85">{t.membership.heroText}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button to="/membership" variant="outline-light" className="border-gold! text-gold! hover:bg-gold! hover:text-forest-dark!">{t.membership.cta}</Button>
              <Link to="/members" className="py-2 font-semibold text-white underline decoration-gold underline-offset-4 transition-colors hover:text-gold">{t.membership.explore}</Link>
            </div>
          </div>
        </div>

        <AyahCarousel />
      </Container>
    </section>
  );
}
