import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, FileText, Pin, ShieldAlert, ScrollText, type LucideIcon } from "lucide-react";
import type { AuditEntry, PendingApprovals, PublishStatus } from "@/types/api";
import { timeAgo } from "@/utils/time";
import { cn } from "@/utils/cn";
import { describeAudit } from "./describeAudit";
import { Panel, PanelEmpty, PanelError, PanelSkeleton, StatusPill } from "./Panel";
import { resourceInfo } from "./resources";
import type { AsyncView } from "./types";

// ------------------------------------------------------------------ pending approvals
export function PendingApprovalsPanel({ view }: { view: AsyncView<PendingApprovals> }) {
  const { data, loading, error, retry } = view;
  const approvable = data?.items.filter((i) => i.canApprove).length ?? 0;
  return (
    <Panel
      id="pending-title"
      title="Pending approvals"
      action={data && data.total > 0 ? <span className="rounded-lg bg-gold px-2.5 py-0.5 text-sm font-bold text-ink">{data.total}</span> : undefined}
    >
      {loading ? (
        <PanelSkeleton rows={3} />
      ) : error ? (
        <PanelError message={error} onRetry={retry} />
      ) : !data || data.total === 0 ? (
        <PanelEmpty icon={CheckCircle2}>Nothing is waiting for approval. You are all caught up.</PanelEmpty>
      ) : (
        <>
          <p role="status" className="mb-3 rounded-xl bg-gold-soft px-4 py-3 text-ink">
            {approvable > 0 ? `${approvable} of the items below ${approvable === 1 ? "needs" : "need"} your approval.` : "These items are waiting for a publisher to review them."}
          </p>
          <ul className="divide-y divide-forest/10">
            {data.items.map((item) => {
              const info = resourceInfo(item.resource);
              const Icon = info.icon;
              return (
                <li key={`${item.resource}-${item.id}`}>
                  <Link to={`/admin/${item.resource}/${item.id}`} className="flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-mist">
                    <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-mist text-forest"><Icon className="h-5 w-5" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-forest">{item.title.en}</span>
                      <span className="block truncate text-sm text-ink/70">
                        {info.label}
                        {item.submittedBy ? ` · by ${item.submittedBy}` : ""} · {timeAgo(item.updatedAt)}
                      </span>
                    </span>
                    {item.canApprove && <span className="hidden shrink-0 rounded-lg bg-forest px-2.5 py-1 text-xs font-semibold text-white sm:inline">Review</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
          {data.total > data.items.length && <p className="mt-3 text-sm text-ink/70">and {data.total - data.items.length} more waiting.</p>}
        </>
      )}
    </Panel>
  );
}

// ------------------------------------------------------------------ administrator activity (audit log)
export function RecentActivityPanel({ entries, allowed, loading, error, retry }: { entries: AuditEntry[] | undefined; allowed: boolean; loading: boolean; error: string | null; retry: () => void }) {
  return (
    <Panel id="activity-title" title="Recent activity">
      {!allowed ? (
        <PanelEmpty icon={ScrollText}>The activity record is not available to your account.</PanelEmpty>
      ) : loading ? (
        <PanelSkeleton rows={4} />
      ) : error ? (
        <PanelError message={error} onRetry={retry} />
      ) : !entries || entries.length === 0 ? (
        <PanelEmpty icon={ScrollText}>No activity has been recorded yet.</PanelEmpty>
      ) : (
        <ul className="divide-y divide-forest/10">
          {entries.map((e) => {
            const s = describeAudit(e);
            return (
              <li key={e.id} className={cn("flex items-start gap-3 px-2 py-3", s.tone === "warning" && "rounded-xl bg-gold-soft/60")}>
                <span aria-hidden className={cn("mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold", s.tone === "warning" ? "bg-gold text-ink" : "bg-mist text-forest")}>
                  {s.tone === "warning" ? <ShieldAlert className="h-4 w-4" /> : s.actor.charAt(0).toUpperCase()}
                </span>
                <p className="min-w-0 flex-1 text-sm text-ink/85">
                  <strong className="break-all font-semibold text-forest">{s.actor}</strong> {s.text}
                  <time dateTime={e.createdAt} title={new Date(e.createdAt).toLocaleString("en-GB")} className="mt-0.5 block text-xs text-ink/70">{timeAgo(e.createdAt)}</time>
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}

// ------------------------------------------------------------------ recent news / notices
export interface RecentRow { id: string; title: string; status: PublishStatus; meta: string; to: string; flag?: ReactNode }

export function RecentContentPanel<T>({ id, title, icon: Icon, view, toRow, emptyText, allTo }: {
  id: string; title: string; icon: LucideIcon; view: AsyncView<T[] | null>; toRow: (item: T) => RecentRow; emptyText: string; allTo: string;
}) {
  const { data, loading, error, retry } = view;
  return (
    <Panel id={id} title={title} action={<Link to={allTo} className="text-sm font-semibold text-forest underline-offset-4 hover:underline">View all</Link>}>
      {loading ? (
        <PanelSkeleton rows={4} />
      ) : error ? (
        <PanelError message={error} onRetry={retry} />
      ) : !data || data.length === 0 ? (
        <PanelEmpty icon={Icon}>{emptyText}</PanelEmpty>
      ) : (
        <ul className="divide-y divide-forest/10">
          {data.map((item) => {
            const row = toRow(item);
            return (
              <li key={row.id}>
                <Link to={row.to} className="flex items-start gap-3 rounded-xl px-2 py-3 hover:bg-mist">
                  <span aria-hidden className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-mist text-forest"><FileText className="h-4 w-4" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate font-semibold text-forest">{row.title}</span>
                      {row.flag}
                    </span>
                    <span className="mt-0.5 block truncate text-sm text-ink/70">{row.meta}</span>
                  </span>
                  <StatusPill status={row.status} />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}

export const PinnedFlag = () => (
  <span title="Pinned" className="inline-flex shrink-0 items-center text-gold-deep"><Pin aria-label="Pinned" className="h-4 w-4" /></span>
);
