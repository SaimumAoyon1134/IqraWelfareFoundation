import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/hooks/useApp";
import { useLanguage } from "@/hooks/useLanguage";

const ease = [0.22, 1, 0.36, 1] as const;

/** Initial load screen. The logo scales in, then the screen lifts away once resources are ready. */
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
          <motion.img
            src="/logo-256.png"
            alt=""
            width={256}
            height={256}
            className="h-32 w-32 rounded-full"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease }}
          />
          <motion.p className="font-display text-xl font-semibold text-white" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.5, ease }}>
            {t.brand.name}
          </motion.p>
          <div aria-hidden className="h-0.5 w-32 overflow-hidden rounded-full bg-white/15">
            <motion.div className="h-full w-1/2 rounded-full bg-gold" animate={{ x: ["-100%", "200%"] }} transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }} />
          </div>
          <span className="sr-only">{t.common.loading}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
