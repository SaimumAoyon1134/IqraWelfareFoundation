import { motion, type Variants } from "framer-motion";
import { Quote } from "lucide-react";
import { LazyImage, Section, SectionHeading } from "@/components/common";
import { useOrganization } from "@/context/OrganizationContext";
import { useLanguage } from "@/hooks/useLanguage";

const ease = [0.22, 1, 0.36, 1] as const;
const viewport = { once: true, margin: "-80px" } as const;

const portrait: Variants = { hidden: { opacity: 0, scale: 0.94 }, shown: { opacity: 1, scale: 1, transition: { duration: 0.9, ease } } };
const quote: Variants = { hidden: { opacity: 0, scale: 0.6, rotate: -20 }, shown: { opacity: 1, scale: 1, rotate: 0, transition: { delay: 0.5, duration: 0.5, ease } } };
/** One slow bob, shared by the photo and its shadow so they stay in step. Skipped for visitors who prefer reduced motion. */
const float = { duration: 7, repeat: Infinity, ease: "easeInOut" } as const;
const rise: Variants = { hidden: { opacity: 0, y: 16 }, shown: { opacity: 1, y: 0, transition: { duration: 0.7, ease } } };

/** Shown on the home and about pages. The photo is the chairman's profile photo from the backend; the logo stands in without one. */
export function ChairmanMessage() {
  const { t } = useLanguage();
  const { members, loading } = useOrganization();
  const m = t.chairmanMessage;
  const photo = members.find((x) => x.role === "chairman")?.photo;

  return (
    <Section tone="white" labelledBy="chairman-title" className="overflow-x-clip">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <motion.div initial="hidden" whileInView="shown" viewport={viewport} className="mx-auto w-full max-w-72 self-start sm:max-w-sm lg:sticky lg:top-32">
          <motion.figure variants={portrait}>
            <motion.div className="relative" animate={{ y: [0, -8, 0] }} transition={float}>
              <div aria-hidden className="absolute -inset-3 rounded-full border border-gold/60" />
              {loading ? (
                <div aria-hidden className="aspect-square animate-pulse rounded-full bg-mist" />
              ) : (
                <LazyImage
                  key={photo ?? "logo"}
                  src={photo ?? "/logo-512.png"}
                  alt={photo ? m.name : t.brand.name}
                  aspect="aspect-square"
                  className="rounded-full ring-3 ring-gold"
                  imgClassName={photo ? "object-top" : undefined}
                  sizes="(min-width:640px) 384px, 288px"
                />
              )}
              <motion.span aria-hidden variants={quote} className="absolute bottom-[6%] right-[6%] grid h-14 w-14 place-items-center rounded-full bg-gold text-forest-dark ring-4 ring-white">
                <Quote className="h-6 w-6" />
              </motion.span>
            </motion.div>
            <motion.div
              aria-hidden
              className="mx-auto mt-10 h-3 w-1/2 rounded-full bg-forest/15 blur-md"
              animate={{ scaleX: [1, 0.9, 1], opacity: [1, 0.75, 1] }}
              transition={float}
            />
          </motion.figure>
        </motion.div>

        <div>
          <motion.div variants={rise} initial="hidden" whileInView="shown" viewport={viewport}>
            <SectionHeading id="chairman-title" title={m.title} />
            <p className="text-statement mt-5 text-gold-deep">{m.greeting}</p>
          </motion.div>

          <div className="mt-7 max-w-prose space-y-5 text-lead text-ink/80">
            {[m.p1, m.p2, m.p3, m.p4].map((text, i) => (
              <motion.p key={i} variants={rise} initial="hidden" whileInView="shown" viewport={viewport}>{text}</motion.p>
            ))}
          </div>

          <motion.div initial="hidden" whileInView="shown" viewport={{ once: true }} className="relative mt-10 max-w-prose pt-7">
            <motion.span
              aria-hidden
              className="absolute inset-x-0 top-0 h-px origin-left bg-gold"
              variants={{ hidden: { scaleX: 0 }, shown: { scaleX: 1, transition: { duration: 0.8, delay: 0.2, ease } } }}
            />
            <motion.div variants={rise}>
              <p className="text-ink/70">{m.regards}</p>
              <p className="mt-2 font-display text-2xl font-semibold text-forest">{m.name}</p>
              <p className="mt-1 font-semibold text-ink/80">{m.role}</p>
              <p className="text-ink/70">{t.brand.name}</p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </Section>
  );
}
