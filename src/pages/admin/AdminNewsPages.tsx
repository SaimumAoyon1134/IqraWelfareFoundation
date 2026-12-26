import { useParams } from "react-router-dom";
import { Seo } from "@/components/common/Seo";
import { AdminShell } from "@/components/admin/AdminShell";
import { RequireAuth } from "@/components/admin/RequireAuth";
import { PanelError, PanelSkeleton } from "@/components/admin/dashboard/Panel";
import { ContentListPage, type ListConfig } from "@/components/admin/content/ContentListPage";
import { NewsEditor } from "@/components/admin/content/NewsEditor";
import { NoticeEditor } from "@/components/admin/content/NoticeEditor";
import { useLoadedRecord } from "@/components/admin/content/useLoadedRecord";
import { NEWS_CATEGORIES, NOTICE_CATEGORIES, type AdminNews, type AdminNotice } from "@/types/admin";
import { thumbUrl } from "@/components/admin/content/forms";
import { shortDate } from "@/utils/time";

const label = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

const NEWS_LIST: ListConfig<AdminNews> = {
  resource: "news", adminPath: "/admin/news", title: "News", singular: "news item",
  perms: { read: "news:read", create: "news:create", publish: "news:publish", delete: "news:delete" },
  categories: NEWS_CATEGORIES.map((c) => ({ value: c, label: label(c) })),
  titleOf: (n) => n.title.en, publication: (n) => n.status, thumbnail: (n) => thumbUrl(n.featuredImage?.url),
  describe: (n) => ({ meta: `${label(n.category)} · ${n.author}${n.publishedAt ? ` · published ${shortDate(n.publishedAt)}` : ""}` }),
  publicPath: (n) => `/news/${n.slug}`,
  emptyText: "No news has been written yet. Press “New news item” to write the first one.",
};

const NOTICE_LIST: ListConfig<AdminNotice> = {
  resource: "notices", adminPath: "/admin/notices", title: "Notices", singular: "notice",
  perms: { read: "notices:read", create: "notices:create", publish: "notices:publish", delete: "notices:delete" },
  categories: NOTICE_CATEGORIES.map((c) => ({ value: c, label: label(c) })),
  titleOf: (n) => n.title.en, publication: (n) => n.status,
  describe: (n) => ({
    meta: `${label(n.category)}${n.deadline ? ` · deadline ${shortDate(n.deadline)}` : ""}${n.expiryDate && new Date(n.expiryDate) < new Date() ? " · expired" : ""}`,
    flag: n.pinned ? <span className="shrink-0 rounded-full bg-gold px-2 py-0.5 text-xs font-semibold text-ink">Pinned</span> : undefined,
  }),
  publicPath: () => "/notices",
  emptyText: "No notices have been written yet. Press “New notice” to write the first one.",
};

export function AdminNewsListPage() {
  return (<><Seo title="News" noIndex path="/admin/news" /><ContentListPage config={NEWS_LIST} /></>);
}
export function AdminNoticesListPage() {
  return (<><Seo title="Notices" noIndex path="/admin/notices" /><ContentListPage config={NOTICE_LIST} /></>);
}

/** `/admin/news/new` writes a new article; `/admin/news/:id` edits an existing one. */
export function AdminNewsEditPage() {
  const { id = "" } = useParams();
  const state = useLoadedRecord<AdminNews>("news", id);
  return (
    <>
      <Seo title="News" noIndex path={`/admin/news/${id}`} />
      <RequireAuth permission={id === "new" ? "news:create" : "news:read"}>
        <AdminShell title={id === "new" ? "New news item" : "Edit news"}>
          {state.loading ? <PanelSkeleton rows={6} /> : state.error ? <PanelError message={state.error} onRetry={state.retry} /> : <NewsEditor key={state.data?.id ?? "new"} record={state.data} />}
        </AdminShell>
      </RequireAuth>
    </>
  );
}

export function AdminNoticeEditPage() {
  const { id = "" } = useParams();
  const state = useLoadedRecord<AdminNotice>("notices", id);
  return (
    <>
      <Seo title="Notices" noIndex path={`/admin/notices/${id}`} />
      <RequireAuth permission={id === "new" ? "notices:create" : "notices:read"}>
        <AdminShell title={id === "new" ? "New notice" : "Edit notice"}>
          {state.loading ? <PanelSkeleton rows={6} /> : state.error ? <PanelError message={state.error} onRetry={state.retry} /> : <NoticeEditor key={state.data?.id ?? "new"} record={state.data} />}
        </AdminShell>
      </RequireAuth>
    </>
  );
}
