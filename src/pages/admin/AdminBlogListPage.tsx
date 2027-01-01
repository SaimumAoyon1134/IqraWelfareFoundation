import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Archive, CalendarClock, EyeOff, ExternalLink, Eye, FileText, Globe, PenLine, Pencil, Plus, RefreshCw, Search, Star, Trash2, type LucideIcon } from "lucide-react";
import { Button, inputClass } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { AdminShell } from "@/components/admin/AdminShell";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { RequireAuth } from "@/components/admin/RequireAuth";
import { useToast } from "@/components/admin/Toast";
import { BlogStatusPill, moment } from "@/components/admin/blog/BlogStatus";
import { thumbUrl } from "@/components/admin/content/forms";
import { Panel, PanelEmpty, PanelError, PanelSkeleton } from "@/components/admin/dashboard/Panel";
import { useAsync } from "@/hooks/useAsync";
import { useAuth } from "@/hooks/useAuth";
import { ApiError } from "@/services/api";
import { blogAdminService } from "@/services/blogService";
import type { AdminBlog, BlogStats } from "@/types/blog";
import { cn } from "@/utils/cn";
import { timeAgo } from "@/utils/time";

const PAGE_SIZE = 10;
const STATS: { key: keyof BlogStats; label: string; icon: LucideIcon; filter: Record<string, string> }[] = [
  { key: "total", label: "Total blogs", icon: FileText, filter: {} },
  { key: "published", label: "Published", icon: Globe, filter: { status: "PUBLISHED" } },
  { key: "draft", label: "Drafts", icon: PenLine, filter: { status: "DRAFT" } },
  { key: "scheduled", label: "Scheduled", icon: CalendarClock, filter: { status: "SCHEDULED" } },
  { key: "featured", label: "Featured", icon: Star, filter: { featured: "true" } },
];
const STATUSES = [["PUBLISHED", "Published"], ["SCHEDULED", "Scheduled"], ["DRAFT", "Draft"], ["PENDING_REVIEW", "Pending review"], ["ARCHIVED", "Archived"]] as const;
const LANGUAGES = [["both", "English and Bangla"], ["en", "English available"], ["bn", "Bangla available"], ["missing-en", "English missing"], ["missing-bn", "Bangla missing"]] as const;
const SORTS = [["updated", "Recently edited"], ["newest", "Newest published"], ["oldest", "Oldest published"], ["title", "Title"]] as const;
const one = (list: readonly (readonly [string, string])[], v: string | null) => (list.some(([x]) => x === v) ? (v as string) : "");

type Action = "publish" | "unpublish" | "archive" | "delete" | "feature" | "unfeature";
const DONE: Record<Action, string> = {
  publish: "Published. It is now live on the website.", unpublish: "Unpublished. It is a draft again.", archive: "Archived.", delete: "Deleted.",
  feature: "This is now the featured article.", unfeature: "The article is no longer featured.",
};
const ASK: Partial<Record<Action, { title: string; label: string; text: string }>> = {
  unpublish: { title: "Unpublish this article?", label: "Unpublish", text: "It will disappear from the website and go back to a draft. Nothing is lost, and you can publish it again later." },
  archive: { title: "Archive this article?", label: "Archive", text: "It will no longer be shown on the website. It stays here, and you can publish it again later." },
  delete: { title: "Delete this article?", label: "Delete permanently", text: "The article, in both languages, and its pictures will be deleted for good. Links to it will stop working. This cannot be undone." },
};

const titleOf = (b: AdminBlog) => b.title.en ?? b.title.bn ?? "Untitled";

function Languages({ blog }: { blog: AdminBlog }) {
  return (
    <span className="flex gap-1">
      {(["en", "bn"] as const).map((l) => {
        const done = blog.languages.includes(l);
        const name = l === "en" ? "English" : "Bangla";
        return (
          <span key={l} title={`${name}: ${done ? "complete" : blog.title[l] ? "incomplete" : "not written"}`} className={cn("rounded-md px-1.5 py-0.5 text-xs font-semibold ring-1 ring-inset", done ? "bg-emerald/12 text-forest ring-emerald/30" : "text-ink/60 ring-ink/20")}>
            {l === "en" ? "EN" : "বাং"}<span className="sr-only">: {done ? "complete" : "incomplete"}</span>{done ? " ✓" : ""}
          </span>
        );
      })}
    </span>
  );
}

const ICON = "grid h-10 w-10 place-items-center rounded-lg transition-colors disabled:opacity-40";
function IconAction({ icon: Icon, label, danger, on, ...rest }: { icon: LucideIcon; label: string; danger?: boolean; on?: boolean; disabled?: boolean; onClick: () => void }) {
  return <button type="button" title={label} aria-label={label} className={cn(ICON, danger ? "text-red-700 hover:bg-red-50" : "text-forest hover:bg-mist")} {...rest}><Icon aria-hidden className={cn("h-5 w-5", on && "fill-gold text-gold-deep")} /></button>;
}

function Body({ refresh, onChanged }: { refresh: number; onChanged: () => void }) {
  const { can } = useAuth();
  const toast = useToast();
  // The filters live in the address, so the back button, a refresh and links from the dashboard all work.
  const [params, setParams] = useSearchParams();
  const q = (params.get("q") ?? "").slice(0, 100);
  const status = one(STATUSES, params.get("status"));
  const language = one(LANGUAGES, params.get("language"));
  const sort = one(SORTS, params.get("sort")) || "updated";
  const featured = params.get("featured") === "true" ? "true" : "";
  const page = Math.max(1, Math.floor(Number(params.get("page"))) || 1);
  const category = /^[a-f\d]{24}$/i.test(params.get("category") ?? "") ? (params.get("category") as string) : "";
  const filtered = Boolean(q || status || language || category || featured);
  const update = (patch: Record<string, string>) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (!("page" in patch)) next.delete("page");
      for (const [k, v] of Object.entries(patch)) { if (v) next.set(k, v); else next.delete(k); }
      return next;
    }, { replace: true });

  const [typed, setTyped] = useState(q);
  useEffect(() => setTyped(q), [q]);
  useEffect(() => {
    if (typed.trim() === q) return;
    const timer = window.setTimeout(() => update({ q: typed.trim() }), 350);
    return () => window.clearTimeout(timer);
  }); // every render on purpose: a waiting search must never act on filters that have changed since

  const stats = useAsync(() => blogAdminService.stats(), [refresh]);
  const categories = useAsync(() => blogAdminService.categories(), [refresh]);
  const list = useAsync(
    () => blogAdminService.list({ page, limit: PAGE_SIZE, sort, search: q || undefined, status: status || undefined, language: language || undefined, category: category || undefined, featured: featured || undefined }),
    [page, sort, q, status, language, category, featured, refresh],
  );
  const data = list.data;
  // After deleting the last item of the last page, step back instead of showing an empty page.
  useEffect(() => { if (data && data.items.length === 0 && page > 1) update({ page: String(Math.max(1, data.pagination.totalPages)) }); }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  const nameOf = (id: string | null) => categories.data?.find((c) => c.id === id)?.name.en ?? "—";
  const [ask, setAsk] = useState<{ blog: AdminBlog; action: Action } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const perform = async (blog: AdminBlog, action: Action) => {
    setBusy(blog.id);
    try {
      if (action === "delete") await blogAdminService.remove(blog.id);
      else if (action === "feature" || action === "unfeature") await blogAdminService.setFeatured(blog.id, action === "feature");
      else await blogAdminService.transition(blog.id, action);
      toast.success(DONE[action]);
      onChanged();
    } catch (err) {
      const details = err instanceof ApiError ? err.errors.map((e) => e.message).join(". ") : "";
      toast.error(err instanceof ApiError ? `${err.message}${details ? `: ${details}.` : ""}` : "That did not work. Please try again.");
    } finally {
      setBusy(null);
      setAsk(null);
    }
  };

  const actions = (b: AdminBlog) => {
    const live = b.status === "PUBLISHED" && !b.scheduled;
    const publisher = can("blogs:publish");
    const off = busy === b.id;
    const t = titleOf(b);
    return (
      <div className="flex flex-wrap items-center gap-0.5">
        {live ? (
          <a href={`/blog/${b.slugs[b.languages[0]!]}`} target="_blank" rel="noopener noreferrer" title="View on the website" aria-label={`View "${t}" on the website`} className={cn(ICON, "text-forest hover:bg-mist")}><ExternalLink aria-hidden className="h-5 w-5" /></a>
        ) : (
          <Link to={`/admin/blogs/${b.id}?preview=1`} title="Preview" aria-label={`Preview "${t}"`} className={cn(ICON, "text-forest hover:bg-mist")}><Eye aria-hidden className="h-5 w-5" /></Link>
        )}
        <Link to={`/admin/blogs/${b.id}`} title="Edit" aria-label={`Edit "${t}"`} className={cn(ICON, "text-forest hover:bg-mist")}><Pencil aria-hidden className="h-5 w-5" /></Link>
        {publisher && (b.status !== "PUBLISHED" || b.scheduled) && <IconAction icon={Globe} label={`Publish "${t}" now`} disabled={off} onClick={() => void perform(b, "publish")} />}
        {publisher && b.status === "PUBLISHED" && <IconAction icon={EyeOff} label={`Unpublish "${t}"`} disabled={off} onClick={() => setAsk({ blog: b, action: "unpublish" })} />}
        {publisher && live && <IconAction icon={Star} on={b.isFeatured} label={b.isFeatured ? `Stop featuring "${t}"` : `Feature "${t}"`} disabled={off} onClick={() => void perform(b, b.isFeatured ? "unfeature" : "feature")} />}
        {publisher && b.status !== "ARCHIVED" && <IconAction icon={Archive} label={`Archive "${t}"`} disabled={off} onClick={() => setAsk({ blog: b, action: "archive" })} />}
        {can("blogs:delete") && <IconAction icon={Trash2} danger label={`Delete "${t}"`} disabled={off} onClick={() => setAsk({ blog: b, action: "delete" })} />}
      </div>
    );
  };
  const thumb = (b: AdminBlog) => {
    const src = thumbUrl(b.featuredImage?.url);
    return src ? <img src={src} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-lg object-cover ring-1 ring-forest/10" /> : <span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-mist text-forest/50"><FileText className="h-6 w-6" /></span>;
  };
  const title = (b: AdminBlog) => (
    <Link to={`/admin/blogs/${b.id}`} className="block min-w-0 hover:underline">
      <span className="flex items-center gap-1.5 font-semibold text-forest">{b.isFeatured && <Star aria-label="Featured" className="h-4 w-4 shrink-0 fill-gold text-gold" />}<span className="line-clamp-2">{titleOf(b)}</span></span>
      {b.title.en && b.title.bn && <span lang="bn" className="line-clamp-1 text-sm text-ink/70">{b.title.bn}</span>}
    </Link>
  );
  const published = (b: AdminBlog) => (b.publishedAt && b.status === "PUBLISHED" ? moment(b.publishedAt) : "—");
  const author = (b: AdminBlog) => b.author.en ?? b.author.bn ?? "—";
  const select = (id: string, label: string, value: string, options: readonly (readonly [string, string])[], all: string | null) => (
    <div>
      <label htmlFor={id} className="sr-only">{label}</label>
      <select id={id} value={value} onChange={(e) => update({ [id.replace("blogs-", "")]: e.target.value })} className={inputClass}>
        {all && <option value="">{all}</option>}
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );

  return (
    <div className="space-y-5">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {STATS.map(({ key, label, icon: Icon, filter }) => (
          <li key={key}>
            <button type="button" onClick={() => setParams(filter, { replace: true })} className="flex w-full items-center gap-3 rounded-2xl bg-white p-4 text-left shadow-soft ring-1 ring-forest/10 transition-shadow hover:shadow-lift">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-mist text-forest"><Icon aria-hidden className="h-5 w-5" /></span>
              <span><span className="block font-display text-2xl font-medium tabular-nums text-forest">{stats.data ? stats.data[key] : stats.error ? "—" : "…"}</span><span className="text-sm text-ink/70">{label}</span></span>
            </button>
          </li>
        ))}
      </ul>

      <div className="grid gap-3 rounded-2xl bg-white p-4 shadow-soft ring-1 ring-forest/10 sm:grid-cols-2 sm:p-5 xl:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))]">
        <div className="relative sm:col-span-2 xl:col-span-1">
          <label htmlFor="blogs-search" className="sr-only">Search articles in English or Bangla</label>
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink/70" />
          <input id="blogs-search" type="search" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Search in English or বাংলা" className={cn(inputClass, "pl-10")} />
        </div>
        {select("blogs-status", "Status", status, STATUSES, "All statuses")}
        {select("blogs-category", "Category", category, (categories.data ?? []).map((c) => [c.id, c.name.en] as const), "All categories")}
        {select("blogs-language", "Languages", language, LANGUAGES, "Any language")}
        {select("blogs-sort", "Sort", sort, SORTS, null)}
      </div>

      <Panel
        id="blogs-title" title={data ? `${data.pagination.total} ${data.pagination.total === 1 ? "article" : "articles"}${filtered ? " found" : ""}` : "Articles"}
        action={filtered ? <Button size="sm" variant="ghost" onClick={() => setParams({}, { replace: true })}>Clear the filters</Button> : undefined}
      >
        {list.loading && !data ? <PanelSkeleton rows={6} /> : list.error ? <PanelError message={list.error} onRetry={list.retry} /> : !data || data.items.length === 0 ? (
          filtered ? <PanelEmpty icon={Search}>Nothing matches these filters.</PanelEmpty> : (
            <PanelEmpty icon={Plus}>No articles have been written yet. {can("blogs:create") && <Link to="/admin/blogs/new" className="font-semibold text-forest underline underline-offset-4">Write the first one</Link>}</PanelEmpty>
          )
        ) : (
          <div aria-busy={list.loading} className={cn(list.loading && "opacity-60")}>
            <div className="hidden overflow-x-auto xl:block">
              <table className="w-full text-left">
                <thead className="border-b border-forest/15 text-sm text-ink/70">
                  <tr>{["Article", "Category", "Author", "Languages", "Status", "Published", "Actions"].map((h) => <th key={h} scope="col" className="whitespace-nowrap px-2 pb-3 font-semibold first:pl-0">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-forest/10">
                  {data.items.map((b) => (
                    <tr key={b.id}>
                      <td className="py-3 pr-2"><div className="flex min-w-56 items-center gap-3">{thumb(b)}{title(b)}</div></td>
                      <td className="px-2 py-3 text-sm">{nameOf(b.category)}</td>
                      <td className="px-2 py-3 text-sm">{author(b)}</td>
                      <td className="whitespace-nowrap px-2 py-3"><Languages blog={b} /></td>
                      <td className="px-2 py-3"><BlogStatusPill blog={b} /></td>
                      <td className="px-2 py-3 text-sm">{published(b)}<span className="block text-ink/60">edited {timeAgo(b.updatedAt)}</span></td>
                      <td className="py-2 pl-2"><div className="min-w-[15.5rem]">{actions(b)}</div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="divide-y divide-forest/10 xl:hidden">
              {data.items.map((b) => (
                <li key={b.id} className="py-4">
                  <div className="flex items-start gap-3">{thumb(b)}<div className="min-w-0 flex-1">{title(b)}<p className="mt-1 text-sm text-ink/70">{nameOf(b.category)} · {author(b)}</p></div></div>
                  <div className="mt-3 flex flex-wrap items-center gap-2"><BlogStatusPill blog={b} /><Languages blog={b} /><span className="text-sm text-ink/70">{published(b) === "—" ? `edited ${timeAgo(b.updatedAt)}` : published(b)}</span></div>
                  <div className="-ml-2 mt-1">{actions(b)}</div>
                </li>
              ))}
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
          </div>
        )}
      </Panel>

      {ask && ASK[ask.action] && (
        <ConfirmDialog open title={ASK[ask.action]!.title} confirmLabel={ASK[ask.action]!.label} danger={ask.action !== "unpublish"} busy={busy === ask.blog.id} onConfirm={() => void perform(ask.blog, ask.action)} onCancel={() => setAsk(null)}>
          <p className="font-semibold text-forest">&ldquo;{titleOf(ask.blog)}&rdquo;</p>
          <p className="mt-2">{ASK[ask.action]!.text}</p>
        </ConfirmDialog>
      )}
    </div>
  );
}

function Screen() {
  const { can } = useAuth();
  const [refresh, setRefresh] = useState(0);
  const again = () => setRefresh((n) => n + 1);
  return (
    <AdminShell
      title="Blog management"
      actions={
        <>
          <Button variant="outline" size="sm" className="max-sm:hidden" aria-label="Refresh the list" onClick={again} leftIcon={<RefreshCw aria-hidden className="h-4 w-4" />}>Refresh</Button>
          {can("blogs:create") && <Button to="/admin/blogs/new" size="sm" leftIcon={<Plus aria-hidden className="h-4 w-4" />}><span className="hidden sm:inline">New article</span><span className="sm:hidden">New</span></Button>}
        </>
      }
    >
      <Body refresh={refresh} onChanged={again} />
    </AdminShell>
  );
}

export default function AdminBlogListPage() {
  return (<><Seo title="Blog management" noIndex path="/admin/blogs" /><RequireAuth permission="blogs:read"><Screen /></RequireAuth></>);
}
