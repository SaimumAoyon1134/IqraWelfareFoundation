import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/hooks/useApp";
import { useLanguage } from "@/hooks/useLanguage";

const ease = [0.22, 1, 0.36, 1] as const;

/** Initial load screen. Pages assemble into the logo, then the screen lifts away once resources are ready. */
export function SplashScreen() {
  const { ready } = useApp();
  const { t } = useLanguage();

  return (
    <AnimatePresence>
      {!ready && (
        <motion.div
          key="splash"
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-[100] grid place-content-center justify-items-center gap-6 bg-forest-dark"
          exit={{ y: "-100%", transition: { duration: 0.7, ease } }}
        >
          <svg viewBox="0 0 48 48" aria-hidden className="h-24 w-24">
            <motion.circle cx="24" cy="24" r="24" fill="#14532D" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, ease }} style={{ transformOrigin: "24px 24px" }} />
            <motion.path d="M10 17c5-2 10-1 14 2v16c-4-3-9-4-14-2V17Z" fill="#FAFAF7" initial={{ x: -14, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.25, duration: 0.5, ease }} />
            <motion.path d="M38 17c-5-2-10-1-14 2v16c4-3 9-4 14-2V17Z" fill="#D4A017" initial={{ x: 14, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.35, duration: 0.5, ease }} />
            <motion.path d="M24 12c3 2 4 5 3 8-3-1-4-5-3-8Z" fill="#16A34A" initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6, duration: 0.5, ease }} />
          </svg>
          <motion.p className="font-display text-xl font-semibold text-white" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.5, ease }}>
            {t.brand.name}
          </motion.p>
          <div aria-hidden className="h-1 w-40 overflow-hidden rounded-full bg-white/15">
            <motion.div className="h-full w-1/2 rounded-full bg-gold" animate={{ x: ["-100%", "200%"] }} transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }} />
          </div>
          <span className="sr-only">{t.common.loading}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
