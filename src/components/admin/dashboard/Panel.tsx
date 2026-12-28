import type { ReactNode } from "react";
import { AlertTriangle, type LucideIcon } from "lucide-react";
import { Button, Skeleton } from "@/components/common";
import type { PublishStatus } from "@/types/api";
import { cn } from "@/utils/cn";

/** A titled card. Every dashboard section uses it so loading, empty and error states look alike. */
export function Panel({ id, title, action, children, className }: { id: string; title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section aria-labelledby={id} className={cn("min-w-0 rounded-2xl bg-white p-5 shadow-soft ring-1 ring-forest/10 sm:p-6", className)}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 id={id} className="font-display text-lg font-semibold text-forest">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function PanelSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div role="status" aria-live="polite" className="space-y-3">
      <span className="sr-only">Loading</span>
      {Array.from({ length: rows }, (_, i) => <Skeleton key={i} className="h-12 w-full" />)}
    </div>
  );
}

export function PanelError({ message, onRetry }: { message?: string | null; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-xl bg-gold-soft p-4 text-ink sm:flex-row sm:items-center">
      <AlertTriangle aria-hidden className="h-6 w-6 shrink-0 text-gold-deep" />
      <p className="flex-1">{message ? `This section could not be loaded: ${message}` : "This section could not be loaded."}</p>
      {onRetry && <Button size="sm" onClick={onRetry}>Try again</Button>}
    </div>
  );
}

export function PanelEmpty({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl bg-mist px-4 py-8 text-center text-ink/75">
      <Icon aria-hidden className="h-8 w-8 text-forest/60" />
      <p>{children}</p>
    </div>
  );
}

const STATUS: Record<PublishStatus, { label: string; cls: string }> = {
  PUBLISHED: { label: "Published", cls: "bg-emerald/12 text-forest ring-emerald/30" },
  PENDING_REVIEW: { label: "Pending review", cls: "bg-gold-soft text-gold-deep ring-gold/40" },
  DRAFT: { label: "Draft", cls: "bg-white text-ink/75 ring-ink/20" },
  ARCHIVED: { label: "Archived", cls: "bg-ink/8 text-ink/70 ring-transparent" },
};

export function StatusPill({ status }: { status: PublishStatus }) {
  const s = STATUS[status];
  return <span className={cn("inline-flex shrink-0 items-center rounded-lg px-2 py-0.5 text-xs ring-1 ring-inset font-semibold", s.cls)}>{s.label}</span>;
}
