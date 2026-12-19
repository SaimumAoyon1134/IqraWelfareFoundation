import { Link } from "react-router-dom";
import { cn } from "@/utils/cn";
import { useLanguage } from "@/hooks/useLanguage";
import logo from "/Users/saimumislam/Downloads/iqra-welfare-foundation foundation/src/data/image/general/logo.png";
/** Placeholder mark (open book + leaf). Replace with the official logo when provided. */
export function LogoMark({ className }: { className?: string }) {
  return (
    // <svg viewBox="0 0 48 48" aria-hidden className={cn("h-10 w-10", className)}>
    //   <circle cx="24" cy="24" r="24" fill="#14532D" />
    //   <path d="M10 17c5-2 10-1 14 2v16c-4-3-9-4-14-2V17Z" fill="#FAFAF7" />
    //   <path d="M38 17c-5-2-10-1-14 2v16c4-3 9-4 14-2V17Z" fill="#D4A017" />
    //   <path d="M24 12c3 2 4 5 3 8-3-1-4-5-3-8Z" fill="#16A34A" />
    // </svg>
    <img src={logo} alt="" className={cn("h-10 w-10 rounded-full", className)} />
  );
}

export function Logo({ tone = "dark", compact, className }: { tone?: "light" | "dark"; compact?: boolean; className?: string }) {
  const { t } = useLanguage();
  return (
    <Link to="/" aria-label={t.brand.name} className={cn("inline-flex items-center gap-3", className)}>
      <LogoMark />
      <span className={cn("font-display text-base font-semibold leading-tight sm:text-lg", compact && "hidden sm:inline", tone === "light" ? "text-white" : "text-forest")}>
        {t.brand.name}
      </span>
    </Link>
  );
}
