import { useEffect, useRef } from "react";
import { gsap } from "@/utils/gsap";

/**
 * Adds the scene's tweens to `tl`. Put a label called "ambient" where the opening ends; everything after it must
 * begin and end on the resting picture, because it is replayed on its own.
 */
export type SceneBuilder = (tl: gsap.core.Timeline, q: gsap.utils.SelectorFunc) => void;

/**
 * Plays an SVG scene with GSAP while it is on screen, then lets it rest. It never loops forever: the calm part plays
 * again only when the visitor scrolls back or points at the card. The JSX is the finished picture, so visitors who
 * prefer reduced motion simply see that. `build` must be defined outside the component.
 */
export function useScene(build: SceneBuilder) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({ paused: true });
      build(tl, gsap.utils.selector(svg));

      const run = () => { if (tl.progress() === 1) tl.play("ambient"); else tl.play(); };
      const observer = new IntersectionObserver(([entry]) => { if (entry?.isIntersecting) run(); else tl.pause(); }, { threshold: 0.35 });
      observer.observe(svg);
      const card = svg.closest("article");
      card?.addEventListener("pointerenter", run);
      return () => {
        observer.disconnect();
        card?.removeEventListener("pointerenter", run);
      };
    });
    return () => mm.revert();
  }, [build]);

  return ref;
}
