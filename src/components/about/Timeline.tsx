import { useEffect, useRef } from "react";
import { AsyncContent, Badge, Card, EmptyState, Section, SectionHeading, Skeleton } from "@/components/common";
import { useOrganization } from "@/context/OrganizationContext";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/utils/cn";
import { gsap } from "@/utils/gsap";

/**
 * Vertical timeline animated by GSAP: the gold line draws as you scroll, each entry rises in.
 * No Framer Motion on any element inside this component.
 */
export function Timeline() {
  const { t, language } = useLanguage();
  const a = t.about;
  const rootRef = useRef<HTMLDivElement>(null);
  const { history, loading, error, reload } = useOrganization();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        gsap.fromTo(".tl-line", { scaleY: 0 }, {
          scaleY: 1, ease: "none",
          scrollTrigger: { trigger: root, start: "top 70%", end: "bottom 70%", scrub: true },
        });
        gsap.utils.toArray<HTMLElement>(".tl-item").forEach((el) => {
          gsap.from(el, { opacity: 0, y: 40, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
        });
      },
      root,
    );
    return () => mm.revert();
  }, [loading, history.length]); // re-run once the data (and so the timeline DOM) exists

  return (
    <Section labelledBy="history-title">
      <SectionHeading id="history-title" title={a.historyTitle} description={a.historyText} />
      {a.historyNote && <p className="mt-4 max-w-2xl text-sm text-ink/70">{a.historyNote}</p>}

      <AsyncContent loading={loading} error={error} onRetry={reload} skeleton={<Skeleton className="mt-14 h-72 w-full" />}>
      {history.length === 0 ? <div className="mt-10"><EmptyState /></div> : (
      <div ref={rootRef} className="relative mt-14">
        <div aria-hidden className="absolute left-4 top-0 h-full w-0.5 bg-forest/15 md:left-1/2 md:-translate-x-1/2" />
        <div aria-hidden className="tl-line absolute left-4 top-0 h-full w-0.5 origin-top bg-gold md:left-1/2 md:-translate-x-1/2" />
        <ol className="space-y-12">
          {history.map((h, i) => (
            <li key={h.id} className="tl-item relative pl-12 md:grid md:grid-cols-2 md:gap-20 md:pl-0">
              <span aria-hidden className="absolute left-4 top-7 h-4 w-4 -translate-x-1/2 rounded-full border-4 border-gold bg-paper md:left-1/2" />
              <Card className={cn("p-6", i % 2 === 0 ? "md:col-start-1" : "md:col-start-2")}>
                <div className="flex flex-wrap gap-2">
                  <Badge tone="gold">{h.year ?? a.dateTbc}</Badge>
                  {h.year === null && <Badge>{a.placeholder}</Badge>}
                </div>
                <h3 className="text-h3 mt-4 text-forest">{h.title[language]}</h3>
                <p className="mt-2 text-ink/75">{h.text[language]}</p>
              </Card>
            </li>
          ))}
        </ol>
      </div>
      )}
      </AsyncContent>
    </Section>
  );
}
