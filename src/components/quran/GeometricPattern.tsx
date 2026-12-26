import { useId } from "react";
import { cn } from "@/utils/cn";

/** Eight-point star lattice, purely decorative. Colour comes from `text-*`, strength from `opacity-*`. */
export function GeometricPattern({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg aria-hidden className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}>
      <defs>
        <pattern id={id} width="96" height="96" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1">
            <rect x="26" y="26" width="44" height="44" />
            <rect x="26" y="26" width="44" height="44" transform="rotate(45 48 48)" />
            <circle cx="48" cy="48" r="12" />
            <path d="M48 0v17M48 79v17M0 48h17M79 48h17M0 0l26 26M96 0L70 26M0 96l26-26M96 96L70 70" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
