import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/common";
import { cn } from "@/utils/cn";

export interface StatCardProps {
  label: string;
  value: string | null | undefined;
  hint?: string | undefined;
  icon: LucideIcon;
  loading?: boolean | undefined;
  /** The data could not be loaded: show a dash and say so */
  failed?: boolean | undefined;
  /** Opens the matching admin screen */
  to?: string | undefined;
  /** Jumps to a section of this page */
  href?: string | undefined;
  accent?: "green" | "gold" | undefined;
}

export function StatCard({ label, value, hint, icon: Icon, loading, failed, to, href, accent = "green" }: StatCardProps) {
  const body: ReactNode = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold text-ink/70">{label}</p>
        <span aria-hidden className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", accent === "gold" ? "bg-gold-soft text-gold-deep" : "bg-mist text-forest")}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      {loading ? (
        <>
          <Skeleton className="mt-3 h-9 w-24" />
          <Skeleton className="mt-3 h-4 w-40 max-w-full" />
        </>
      ) : (
        <>
          <p className="mt-3 font-display text-4xl font-medium leading-none tracking-tight tabular-nums text-forest">{failed || value === null || value === undefined ? "—" : value}</p>
          <p className="mt-2 text-sm text-ink/70">{failed ? "Could not be loaded" : hint}</p>
        </>
      )}
    </>
  );
  const cls = "block h-full min-w-0 rounded-2xl bg-white p-5 shadow-soft ring-1 ring-forest/10";
  const interactive = cn(cls, "transition-[box-shadow] duration-200 hover:shadow-lift hover:ring-forest/25");
  if (to) return <Link to={to} className={interactive}>{body}</Link>;
  if (href) return <a href={href} className={interactive}>{body}</a>;
  return <div className={cls}>{body}</div>;
}
