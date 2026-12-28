import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

/** Thin reading-progress bar along the top edge. Hidden for reduced-motion users. */
export function ScrollProgress() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  if (reduce) return null;
  return <motion.div aria-hidden style={{ scaleX }} className="fixed inset-x-0 top-0 z-[45] h-0.5 origin-left bg-gold" />;
}
