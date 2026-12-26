import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

/** Eight-point star holding a verse number or an icon. */
export function StarMedallion({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("relative grid h-14 w-14 shrink-0 place-items-center", className)}>
      <svg aria-hidden viewBox="0 0 56 56" className="absolute inset-0 h-full w-full text-gold">
        <g fill="currentColor">
          <rect x="9" y="9" width="38" height="38" rx="3" />
          <rect x="9" y="9" width="38" height="38" rx="3" transform="rotate(45 28 28)" />
        </g>
        <circle cx="28" cy="28" r="17" fill="var(--color-forest-dark)" />
      </svg>
      <span className="relative font-display text-xl font-bold leading-none text-white">{children}</span>
    </span>
  );
}
