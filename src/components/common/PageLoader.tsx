import { motion } from "framer-motion";
import { LogoMark } from "./Logo";
import { useLanguage } from "@/hooks/useLanguage";

/** Suspense fallback while a lazy route chunk loads. */
export function PageLoader() {
  const { t } = useLanguage();
  return (
    <div role="status" aria-live="polite" className="grid min-h-[60vh] place-items-center">
      <motion.div animate={{ scale: [1, 1.08, 1], opacity: [0.7, 1, 0.7] }} transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}>
        <LogoMark className="h-14 w-14" />
      </motion.div>
      <span className="sr-only">{t.common.loading}</span>
    </div>
  );
}
