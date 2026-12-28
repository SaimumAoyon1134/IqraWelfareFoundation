import { motion } from "framer-motion";

/** Donation / campaign progress. Values come from verified data only. */
export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div>
      {/* The track watches the viewport: the bar itself starts at zero width, which an observer can miss. */}
      <motion.div initial="hidden" whileInView="shown" viewport={{ once: true }} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="h-2 overflow-hidden rounded-full bg-forest/10">
        <motion.div
          className="h-full origin-left rounded-full bg-gold"
          style={{ width: `${pct}%` }}
          variants={{ hidden: { scaleX: 0 }, shown: { scaleX: 1 } }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        />
      </motion.div>
      <p className="mt-2 text-sm font-semibold text-forest">{pct}%</p>
    </div>
  );
}
