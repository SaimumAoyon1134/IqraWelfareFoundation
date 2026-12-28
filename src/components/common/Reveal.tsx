import type { ReactNode } from "react";
import { motion, type Variants } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Entrance reveal on scroll, via Framer Motion only.
 * Rule: GSAP never targets elements wrapped in Reveal (avoids two libraries fighting over transforms).
 * Use sparingly: group content in one Reveal rather than wrapping every card.
 */
export function Reveal({ children, delay = 0, y = 16, className }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

const group: Variants = { hidden: {}, shown: { transition: { staggerChildren: 0.07 } } };
const item: Variants = { hidden: { opacity: 0, y: 16 }, shown: { opacity: 1, y: 0, transition: { duration: 0.55, ease } } };

/** A list whose items arrive one after another. One viewport observer for the whole list, however many items it holds. */
export function RevealList({ children, className, as = "ul" }: { children: ReactNode; className?: string; as?: "ul" | "ol" }) {
  const List = as === "ol" ? motion.ol : motion.ul;
  return (
    <List className={className} variants={group} initial="hidden" whileInView="shown" viewport={{ once: true, margin: "-60px" }}>
      {children}
    </List>
  );
}

/** Direct child of RevealList. */
export function RevealItem({ children, className }: { children: ReactNode; className?: string }) {
  return <motion.li className={className} variants={item}>{children}</motion.li>;
}
