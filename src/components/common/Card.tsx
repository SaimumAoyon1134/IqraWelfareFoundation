import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

/** Surface used by activity, news, notice and member cards. `interactive` raises it on hover; children can answer with `group-hover/card:`. */
export function Card({ children, className, interactive = false }: { children: ReactNode; className?: string; interactive?: boolean }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-forest/10",
        interactive && "group/card transition-[box-shadow] duration-300 hover:shadow-lift hover:ring-forest/20",
        className,
      )}
    >
      {children}
    </div>
  );
}
