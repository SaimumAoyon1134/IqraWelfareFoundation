import { memo } from "react";
import { motion } from "framer-motion";
import { Languages } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/utils/cn";
import type { Language } from "@/types";

const OPTIONS: { value: Language; label: string; aria: string }[] = [
  { value: "en", label: "EN", aria: "English" },
  { value: "bn", label: "বাং", aria: "বাংলা" },
];

interface Props {
  /** "light" over the transparent hero, "dark" once the navbar has a solid background */
  tone?: "light" | "dark";
  className?: string;
}

/** Sliding-pill EN / বাং switch. Placed in the navbar in Phase 3. */
export const LanguageToggle = memo(function LanguageToggle({ tone = "dark", className }: Props) {
  const { language, setLanguage, t } = useLanguage();
  const light = tone === "light";

  return (
    <div
      role="group"
      aria-label={t.nav.language}
      className={cn(
        "relative inline-flex items-center rounded-xl p-1 text-sm font-semibold",
        light ? "bg-forest-dark/40 text-white ring-1 ring-white/25" : "bg-forest/5 text-forest ring-1 ring-forest/15",
        className,
      )}
    >
      <Languages aria-hidden className="mx-1.5 h-4 w-4 opacity-70 lg:max-xl:hidden" />
      {OPTIONS.map((o) => {
        const active = language === o.value;
        return (
          <button
            key={o.value}
            type="button"
            lang={o.value}
            aria-label={o.aria}
            aria-pressed={active}
            onClick={() => setLanguage(o.value)}
            className={cn("relative z-10 min-h-9 min-w-11 rounded-lg px-3 py-1 transition-colors", active && (light ? "text-forest" : "text-white"))}
          >
            {active && (
              <motion.span
                layoutId="lang-pill"
                className={cn("absolute inset-0 -z-10 rounded-lg", light ? "bg-white" : "bg-forest")}
                transition={{ type: "spring", stiffness: 500, damping: 36 }}
              />
            )}
            {o.label}
          </button>
        );
      })}
    </div>
  );
});
