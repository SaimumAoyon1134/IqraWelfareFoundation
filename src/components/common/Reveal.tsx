import type { ReactNode } from "react";
import { motion } from "framer-motion";

/**
 * Entrance reveal on scroll, via Framer Motion only.
 * Rule: GSAP never targets elements wrapped in Reveal (avoids two libraries fighting over transforms).
 * Use sparingly: group content in one Reveal rather than wrapping every card.
 */
export function Reveal({ children, delay = 0, y = 24, className }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
