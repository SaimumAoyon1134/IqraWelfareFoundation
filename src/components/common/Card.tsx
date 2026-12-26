import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

/** Surface used by activity, news, notice and member cards. `interactive` adds a lift on hover. */
export function Card({ children, className, interactive = false }: { children: ReactNode; className?: string; interactive?: boolean }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-forest/8",
        interactive && "transition duration-300 hover:-translate-y-1 hover:shadow-lift motion-reduce:hover:translate-y-0",
        className,
      )}
    >
      {children}
    </div>
  );
}
