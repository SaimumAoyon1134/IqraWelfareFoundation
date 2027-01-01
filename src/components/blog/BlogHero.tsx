import { useEffect, useRef } from "react";
import { Container } from "@/components/common";
import { GeometricPattern } from "@/components/quran/GeometricPattern";
import { useLanguage } from "@/hooks/useLanguage";
import { gsap } from "@/utils/gsap";

/** Opening band of the blog. Animated by GSAP only, like the home hero. Split on spaces, so Bangla conjuncts never break. */
export function BlogHero() {
  const { t, language } = useLanguage();
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!root.current) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".blog-word", { yPercent: 115, duration: 0.9, ease: "power4.out", stagger: 0.07 });
      gsap.from(".blog-rule", { scaleX: 0, duration: 0.9, ease: "power3.inOut", delay: 0.25 });
      gsap.from(".blog-fade", { y: 18, opacity: 0, duration: 0.8, ease: "power3.out", delay: 0.45 });
    }, root.current);
    return () => mm.revert();
  }, [language]);

  return (
    <section ref={root} aria-labelledby="blog-title" className="relative isolate overflow-hidden bg-forest-dark py-16 text-white sm:py-24 lg:py-28">
      <div aria-hidden className="absolute inset-y-0 right-0 -z-10 w-full opacity-60 [mask-image:linear-gradient(to_left,black,transparent_70%)] sm:w-3/5 sm:opacity-100">
        <GeometricPattern className="text-gold opacity-25" />
      </div>
      <Container>
        <h1 id="blog-title" key={language} aria-label={t.blog.heroTitle} className="text-h1 max-w-4xl">
          {t.blog.heroTitle.split(" ").map((word, i) => (
            // The padding gives tall Bangla signs and English descenders room inside the mask.
            <span key={i} aria-hidden className="-my-[0.12em] mr-[0.24em] inline-block overflow-hidden py-[0.12em] align-bottom"><span className="blog-word inline-block">{word}</span></span>
          ))}
        </h1>
        <div aria-hidden className="blog-rule mt-8 h-0.5 w-24 origin-left bg-gold" />
        <p className="blog-fade text-lead mt-6 max-w-2xl text-white/85">{t.blog.heroText}</p>
      </Container>
    </section>
  );
}
