import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ExternalLink, Plus, Search } from "lucide-react";
import { Button, inputClass } from "@/components/common";
import { AdminShell } from "@/components/admin/AdminShell";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { RequireAuth } from "@/components/admin/RequireAuth";
import { useToast } from "@/components/admin/Toast";
import { Panel, PanelEmpty, PanelError, PanelSkeleton, StatusPill } from "@/components/admin/dashboard/Panel";
import { useAsync } from "@/hooks/useAsync";
import { useAuth } from "@/hooks/useAuth";
import { ApiError } from "@/services/api";
import { contentApi } from "@/services/adminContentService";
import type { ContentAction } from "@/types/admin";
import type { PublishStatus } from "@/types/api";
import { timeAgo } from "@/utils/time";
import { allowedActions, type StatusAction } from "./forms";

export interface AdminListItem { id: string; updatedAt: string }

export interface ListConfig<T extends AdminListItem> {
  /** API path, e.g. "news" */
  resource: string;
  /** Screen path, e.g. "/admin/news" */
  adminPath: string;
  title: string;
  /** "news item", "notice": used in messages */
  singular: string;
  perms: { read: string; create: string; publish: string; delete: string };
  categories: { value: string; label: string }[];
  /** Name of the status filter the API uses (projects call it publishStatus) */
  statusParam?: string;
  /** Name of the category filter the API uses (team members filter by "designation") */
  categoryParam?: string;
  /** Text of the create button, when "New <thing>" does not fit */
  newLabel?: string;
  titleOf: (item: T) => string;
  /** The publication status (projects keep it in a separate field from their project stage). */
  publication: (item: T) => PublishStatus;
  /** A small picture for the row, if the content type has one */
  thumbnail?: (item: T) => string | null;
  describe: (item: T) => { meta: string; flag?: ReactNode };
  /** Address of the public page, to offer "View on website" for published items */
  publicPath?: (item: T) => string;
  emptyText: string;
}

const TABS: { value: string; label: string }[] = [
  { value: "", label: "All" }, { value: "PUBLISHED", label: "Published" }, { value: "DRAFT", label: "Drafts" }, { value: "ARCHIVED", label: "Archived" },
];
const STATUS_VALUES = ["PENDING_REVIEW", "PUBLISHED", "DRAFT", "ARCHIVED"];
const PAGE_SIZE = 10;

const CONFIRM_TEXT: Record<"unpublish" | "archive" | "delete", { title: string; body: (s: string) => string; label: string }> = {
  unpublish: { title: "Unpublish this item?", label: "Unpublish", body: (s) => `This ${s} will disappear from the website and go back to a draft. You can publish it again later.` },
  archive: { title: "Archive this item?", label: "Archive", body: (s) => `This ${s} will no longer be shown on the website. It stays here, and you can publish it again later.` },
  delete: { title: "Delete this item?", label: "Delete permanently", body: (s) => `This ${s} and its uploaded files will be deleted for good. This cannot be undone.` },
};
const TOAST_TEXT: Record<StatusAction, string> = { publish: "Published. It is now live on the website.", unpublish: "Unpublished. It is a draft again.", archive: "Archived.", reject: "Sent back to draft.", delete: "Deleted." };

/** List, search, filter and quick actions for one kind of content. */
export function ContentListPage<T extends AdminListItem>({ config }: { config: ListConfig<T> }) {
  return (
    <RequireAuth permission={config.perms.read}>
      <AdminShell title={config.title} actions={<CreateButton config={config} />}>
        <ListBody config={config} />
      </AdminShell>
    </RequireAuth>
  );
}

function CreateButton<T extends AdminListItem>({ config }: { config: ListConfig<T> }) {
  const { can } = useAuth();
  if (!can(config.perms.create)) return null;
  return <Button to={`${config.adminPath}/new`} size="sm" leftIcon={<Plus aria-hidden className="h-4 w-4" />}><span className="hidden sm:inline">{config.newLabel ?? `New ${config.singular}`}</span><span className="sm:hidden">{config.newLabel ? "Add" : "New"}</span></Button>;
}

function ListBody<T extends AdminListItem>({ config }: { config: ListConfig<T> }) {
  const { can } = useAuth();
  const toast = useToast();
  const api = useMemo(() => contentApi<T>(config.resource), [config.resource]);
  const statusParam = config.statusParam ?? "status";

  // The filters live in the address, so the back button, a refresh and a link from the dashboard all work.
  const [params, setParams] = useSearchParams();
  const rawStatus = params.get("status") ?? "";
  const status = STATUS_VALUES.includes(rawStatus) ? rawStatus : "";
  const q = params.get("q") ?? "";
  const rawCategory = params.get("category") ?? "";
  const category = config.categories.some((c) => c.value === rawCategory) ? rawCategory : "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) { if (v) next.set(k, v); else next.delete(k); }
    if (!("page" in patch)) next.delete("page");
    setParams(next, { replace: true });
  };

  const [search, setSearch] = useState(q);
  useEffect(() => setSearch(q), [q]);
  useEffect(() => {
    if (search.trim() === q) return;
    const timer = window.setTimeout(() => update({ q: search.trim() || null }), 350);
    return () => window.clearTimeout(timer);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  const [reload, setReload] = useState(0);
  const list = useAsync(
    () => api.list({ page, limit: PAGE_SIZE, sort: "updated", search: q || undefined, [config.categoryParam ?? "category"]: category || undefined, [statusParam]: status || undefined }),
    [api, page, q, status, category, reload, statusParam, config.categoryParam],
  );
  const data = list.data;
  // After deleting the last item of the last page, step back instead of showing an empty page.
  useEffect(() => { if (data && data.items.length === 0 && page > 1) update({ page: String(page - 1) }); }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  const [confirm, setConfirm] = useState<{ item: T; action: "unpublish" | "archive" | "delete" } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const perform = async (item: T, action: StatusAction) => {
    setBusyId(item.id);
    try {
      if (action === "delete") await api.remove(item.id);
      else await api.transition(item.id, action as ContentAction);
      toast.success(TOAST_TEXT[action]);
      setReload((n) => n + 1);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "That did not work. Please try again.");
    } finally {
      setBusyId(null);
      setConfirm(null);
    }
  };

  const filtered = Boolean(q || status || category);
  const tabs = status === "PENDING_REVIEW" ? [...TABS, { value: "PENDING_REVIEW", label: "In review" }] : TABS;

  return (
    <div className="space-y-5">
      <div className="space-y-4 rounded-2xl bg-white p-4 shadow-soft ring-1 ring-forest/8 sm:p-5">
        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button key={t.value} type="button" aria-pressed={status === t.value} onClick={() => update({ status: t.value || null })}
              className={`min-h-10 rounded-full px-4 text-sm font-semibold ring-1 transition-colors ${status === t.value ? "bg-forest text-white ring-forest" : "bg-white text-forest ring-forest/25 hover:bg-mist"}`}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <label htmlFor="list-search" className="sr-only">Search {config.title}</label>
            <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink/45" />
            <input id="list-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search by title`} className={`${inputClass} pl-10`} />
          </div>
          {config.categories.length > 0 && (
            <div className="sm:w-56">
              <label htmlFor="list-category" className="sr-only">Category</label>
              <select id="list-category" value={category} onChange={(e) => update({ category: e.target.value || null })} className={inputClass}>
                <option value="">All categories</option>
                {config.categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
          )}
        </div>
      </div>

      <Panel id="list-title" title={data ? `${data.pagination.total} ${data.pagination.total === 1 ? config.singular : config.title.toLowerCase()}${filtered ? " found" : ""}` : config.title}>
        {list.loading && !data ? (
          <PanelSkeleton rows={5} />
        ) : list.error ? (
          <PanelError message={list.error} onRetry={list.retry} />
        ) : !data || data.items.length === 0 ? (
          filtered ? (
            <PanelEmpty icon={Search}>
              Nothing matches these filters. <button type="button" className="font-semibold text-forest underline underline-offset-4" onClick={() => { setSearch(""); setParams(new URLSearchParams(), { replace: true }); }}>Clear the filters</button>
            </PanelEmpty>
          ) : (
            <PanelEmpty icon={Plus}>{config.emptyText}</PanelEmpty>
          )
        ) : (
          <>
            <ul className={`divide-y divide-forest/10 ${list.loading ? "opacity-60" : ""}`} aria-busy={list.loading}>
              {data.items.map((item) => {
                const d = config.describe(item);
                const status = config.publication(item);
                const title = config.titleOf(item);
                const thumb = config.thumbnail?.(item) ?? null;
                const actions = allowedActions(status).filter((a) => (a === "delete" ? can(config.perms.delete) : can(config.perms.publish)));
                const busy = busyId === item.id;
                const href = status === "PUBLISHED" && config.publicPath ? config.publicPath(item) : null;
                return (
                  <li key={item.id} className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center">
                    <Link to={`${config.adminPath}/${item.id}`} className="flex min-w-0 flex-1 items-center gap-3 rounded-lg hover:bg-mist/60">
                      {thumb && <img src={thumb} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-lg object-cover ring-1 ring-forest/10" />}
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate font-semibold text-forest">{title}</span>
                          {d.flag}
                        </span>
                        <span className="mt-0.5 block truncate text-sm text-ink/65">{d.meta} · updated {timeAgo(item.updatedAt)}</span>
                      </span>
                    </Link>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill status={status} />
                      <Button to={`${config.adminPath}/${item.id}`} variant="outline" size="sm">Edit</Button>
                      {actions.includes("publish") && <Button size="sm" disabled={busy} onClick={() => void perform(item, "publish")}>{status === "ARCHIVED" ? "Publish again" : "Publish"}</Button>}
                      {actions.includes("unpublish") && <Button variant="outline" size="sm" disabled={busy} onClick={() => setConfirm({ item, action: "unpublish" })}>Unpublish</Button>}
                      {actions.includes("archive") && <Button variant="outline" size="sm" disabled={busy} onClick={() => setConfirm({ item, action: "archive" })}>Archive</Button>}
                      {actions.includes("delete") && <Button variant="outline-danger" size="sm" disabled={busy} onClick={() => setConfirm({ item, action: "delete" })}>Delete</Button>}
                      {href && <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`View "${title}" on the website`} className="grid h-10 w-10 place-items-center rounded-xl text-forest hover:bg-mist"><ExternalLink aria-hidden className="h-5 w-5" /></a>}
                    </div>
                  </li>
                );
              })}
            </ul>
            {data.pagination.totalPages > 1 && (
              <nav aria-label="Pages" className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-forest/10 pt-4 text-sm">
                <p className="text-ink/70">Page {data.pagination.page} of {data.pagination.totalPages}</p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })}>Previous</Button>
                  <Button variant="outline" size="sm" disabled={page >= data.pagination.totalPages} onClick={() => update({ page: String(page + 1) })}>Next</Button>
                </div>
              </nav>
            )}
          </>
        )}
      </Panel>

      {confirm && (
        <ConfirmDialog
          open title={CONFIRM_TEXT[confirm.action].title} confirmLabel={CONFIRM_TEXT[confirm.action].label} danger={confirm.action !== "unpublish"} busy={busyId === confirm.item.id}
          onConfirm={() => void perform(confirm.item, confirm.action)} onCancel={() => setConfirm(null)}
        >
          <p className="font-semibold text-forest">&ldquo;{config.titleOf(confirm.item)}&rdquo;</p>
          <p className="mt-2">{CONFIRM_TEXT[confirm.action].body(config.singular)}</p>
        </ConfirmDialog>
      )}
    </div>
  );
}
