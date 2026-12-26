import { useEffect, useRef } from "react";
import { gsap } from "@/utils/gsap";
import { formatNumber } from "@/utils/format";
import { useLanguage } from "@/hooks/useLanguage";

/**
 * GSAP + ScrollTrigger counter. The animated <span> has no React-managed children (GSAP owns its text),
 * and screen readers get the final number from a separate sr-only span.
 */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const { language } = useLanguage();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.textContent = formatNumber(value, language);

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const state = { v: 0 };
      el.textContent = formatNumber(0, language);
      gsap.to(state, {
        v: value,
        duration: 2,
        ease: "power2.out",
        onUpdate: () => { el.textContent = formatNumber(Math.round(state.v), language); },
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
      return () => { el.textContent = formatNumber(value, language); };
    });
    return () => mm.revert();
  }, [value, language]);

  return (
    <>
      <span ref={ref} aria-hidden className={className} />
      <span className="sr-only">{formatNumber(value, language)}</span>
    </>
  );
}
