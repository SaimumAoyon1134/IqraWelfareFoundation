import { Link } from "react-router-dom";
import { cn } from "@/utils/cn";
import { useLanguage } from "@/hooks/useLanguage";

/** Official logo. Decorative here: the organization name always sits beside it or in the link's label. */
export function LogoMark({ className }: { className?: string }) {
  return <img src="/logo-256.png" alt="" width={256} height={256} decoding="async" className={cn("h-10 w-10 shrink-0 rounded-full object-contain", className)} />;
}

export function Logo({ tone = "dark", compact, className }: { tone?: "light" | "dark"; compact?: boolean; className?: string }) {
  const { t } = useLanguage();
  return (
    <Link to="/" aria-label={t.brand.name} className={cn("inline-flex items-center gap-3", className)}>
      <LogoMark className="h-12 w-12 sm:h-14 sm:w-14 lg:max-xl:h-12 lg:max-xl:w-12" />
      <span className={cn("font-display text-base font-semibold leading-tight sm:text-lg lg:max-xl:max-w-32 lg:max-xl:text-base", compact && "hidden sm:inline", tone === "light" ? "text-white" : "text-forest")}>
        {t.brand.name}
      </span>
    </Link>
  );
}
