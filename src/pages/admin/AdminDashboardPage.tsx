import { useState } from "react";
import { Bell, BookOpenText, CalendarDays, ClipboardCheck, FolderKanban, HeartHandshake, Newspaper, RefreshCw, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { Button } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { AdminShell } from "@/components/admin/AdminShell";
import { RequireAuth } from "@/components/admin/RequireAuth";
import { ContentStatusChart, DonationsChart, DonutChart, type StatusRow } from "@/components/admin/dashboard/charts";
import { PendingApprovalsPanel, PinnedFlag, RecentActivityPanel, RecentContentPanel } from "@/components/admin/dashboard/Lists";
import { Panel, PanelEmpty, PanelError, PanelSkeleton } from "@/components/admin/dashboard/Panel";
import { QuickActions } from "@/components/admin/dashboard/QuickActions";
import { resourceInfo } from "@/components/admin/dashboard/resources";
import { StatCard, type StatCardProps } from "@/components/admin/dashboard/StatCard";
import { useAsync } from "@/hooks/useAsync";
import { useAuth } from "@/hooks/useAuth";
import { dashboardService } from "@/services/dashboardService";
import { formatCurrency, formatNumber } from "@/utils/format";
import { shortDate, timeAgo } from "@/utils/time";
import type { DashboardOverview, DonationsSummary, RecentNewsItem, RecentNoticeItem } from "@/types/api";

const CONTENT_ORDER = ["blogs", "news", "notices", "activities", "events", "projects", "gallery", "videos"] as const;
const CONTENT_LABEL: Record<string, string> = { blogs: "Blog", news: "News", notices: "Notices", activities: "Activities", events: "Events", projects: "Projects", gallery: "Photos", videos: "Videos" };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const n = (v: number | undefined) => (v === undefined ? null : formatNumber(v, "en"));

function DashboardContent({ refresh }: { refresh: number }) {
  const { can, profile } = useAuth();
  // Every section loads on its own: one slow or failing request never blanks the page.
  const overview = useAsync(() => dashboardService.overview(), [refresh]);
  const pending = useAsync(() => dashboardService.pendingApprovals(8), [refresh]);
  const news = useAsync<RecentNewsItem[] | null>(() => (can("news:read") ? dashboardService.recentNews(5) : Promise.resolve(null)), [refresh]);
  const notices = useAsync<RecentNoticeItem[] | null>(() => (can("notices:read") ? dashboardService.recentNotices(5) : Promise.resolve(null)), [refresh]);
  const donations = useAsync<DonationsSummary | null>(() => (can("donations:read") ? dashboardService.donationsSummary() : Promise.resolve(null)), [refresh]);

  const data = overview.data;
  const content: DashboardOverview["content"] = data?.content ?? {};
  const base = { loading: overview.loading, failed: !!overview.error };

  // ---- statistic cards: only what this role may read ----
  const cards: { id: string; props: StatCardProps }[] = [];
  const c = content;
  if (can("blogs:read")) cards.push({ id: "blogs", props: { ...base, label: "Published blogs", value: n(c.blogs?.published), hint: c.blogs ? `${n(c.blogs.total)} in total · ${n(c.blogs.draft)} drafts · ${n(c.blogs.scheduled ?? 0)} scheduled` : undefined, icon: BookOpenText, to: "/admin/blogs" } });
  if (can("news:read")) cards.push({ id: "news", props: { ...base, label: "Published news", value: n(c.news?.published), hint: c.news ? `${n(c.news.total)} in total · ${n(c.news.draft)} drafts` : undefined, icon: Newspaper, to: "/admin/news" } });
  if (can("notices:read")) cards.push({ id: "notices", props: { ...base, label: "Notices", value: n(c.notices?.total), hint: c.notices ? `${n(c.notices.published)} published · ${n(c.notices.pendingReview)} in review` : undefined, icon: Bell, to: "/admin/notices" } });
  if (can("activities:read")) cards.push({ id: "activities", props: { ...base, label: "Activities", value: n(c.activities?.total), hint: c.activities ? `${n(c.activities.published)} published` : undefined, icon: HeartHandshake, to: "/admin/activities" } });
  if (can("events:read")) cards.push({ id: "events", props: { ...base, label: "Events", value: n(c.events?.total), hint: c.events ? `${n(c.events.published)} published · ${n(c.events.upcoming)} upcoming` : undefined, icon: CalendarDays, to: "/admin/events" } });
  if (can("projects:read")) cards.push({ id: "projects", props: { ...base, label: "Projects", value: n(c.projects?.total), hint: c.projects ? `${n(c.projects.published)} published · ${n(c.projects.ongoing)} ongoing` : undefined, icon: FolderKanban, to: "/admin/projects" } });
  if (can("donations:read")) {
    const d = data?.donations;
    cards.push({ id: "donations", props: { ...base, label: "Total donations", value: d ? formatCurrency(d.verifiedAmount, "en") : null, hint: d ? `${n(d.verifiedCount)} confirmed · ${n(d.pendingCount)} awaiting payment` : undefined, icon: Wallet, to: "/admin/donations" } });
  }
  const p = pending.data;
  const pendingHint = p ? (p.total === 0 ? "Nothing is waiting" : Object.entries(p.counts).slice(0, 3).map(([k, v]) => `${resourceInfo(k).label} ${v}`).join(" · ")) : undefined;
  cards.push({ id: "pending", props: { label: "Pending approvals", value: p ? formatNumber(p.total, "en") : null, hint: pendingHint, icon: ClipboardCheck, accent: p && p.total > 0 ? "gold" : "green", href: "#pending-approvals", loading: pending.loading, failed: !!pending.error } });

  // ---- charts ----
  const rows: StatusRow[] = CONTENT_ORDER.flatMap((key) => {
    const counts = content[key];
    return counts ? [{ key, label: CONTENT_LABEL[key] ?? key, counts }] : [];
  });
  const slices = rows.filter((r) => r.counts.published > 0).map((r) => ({ label: r.label, value: r.counts.published }));
  const haveContentAccess = CONTENT_ORDER.some((k) => can(`${k}:read`));

  const don = donations.data;
  const donationTotal = don ? don.timeline.reduce((sum, d) => sum + d.amount, 0) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-statement text-forest">Welcome back{profile ? `, ${profile.name.split(" ")[0]}` : ""}</h2>
        <p className="mt-1 text-ink/70">
          {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" })}. Here is what needs your attention.
        </p>
      </div>

      <QuickActions />

      {overview.error && <PanelError message={overview.error} onRetry={overview.retry} />}

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => <li key={card.id} className="flex"><div className="w-full"><StatCard {...card.props} /></div></li>)}
      </ul>

      <div className="grid gap-6 xl:grid-cols-2">
        <div id="pending-approvals" className="min-w-0 scroll-mt-24"><PendingApprovalsPanel view={pending} /></div>
        <RecentActivityPanel entries={data?.recentActivity} allowed={can("audit:read")} loading={overview.loading} error={overview.error} retry={overview.retry} />
      </div>

      {haveContentAccess && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Panel id="status-title" title="Content by status" className="lg:col-span-2">
            {overview.loading ? <PanelSkeleton rows={5} /> : overview.error ? <PanelError message={overview.error} onRetry={overview.retry} /> : rows.length === 0 ? <PanelEmpty icon={Newspaper}>There is no content to chart yet.</PanelEmpty> : <ContentStatusChart rows={rows} />}
          </Panel>
          <Panel id="published-title" title="What is published">
            {overview.loading ? <PanelSkeleton rows={3} /> : overview.error ? <PanelError message={overview.error} onRetry={overview.retry} /> : slices.length === 0 ? <PanelEmpty icon={Newspaper}>Nothing has been published yet.</PanelEmpty> : <DonutChart slices={slices} centerLabel="published" />}
          </Panel>
        </div>
      )}

      {can("donations:read") && (
        <Panel id="donations-title" title="Confirmed donations, last 30 days">
          {donations.loading ? (
            <PanelSkeleton rows={4} />
          ) : donations.error ? (
            <PanelError message={donations.error} onRetry={donations.retry} />
          ) : !don || donationTotal === 0 ? (
            <PanelEmpty icon={Wallet}>No donations were confirmed in the last 30 days.</PanelEmpty>
          ) : (
            <div className="space-y-4">
              <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div><dt className="text-sm text-ink/70">Last 30 days</dt><dd className="font-display text-2xl font-medium tabular-nums text-forest">{formatCurrency(don.last30Days.amount, "en")}</dd><dd className="text-sm text-ink/70">{formatNumber(don.last30Days.count, "en")} donations</dd></div>
                <div>
                  <dt className="text-sm text-ink/70">Compared with the 30 days before</dt>
                  <dd className="flex items-center gap-1 font-display text-2xl font-medium tabular-nums text-forest">
                    {don.trendPercent === null ? "—" : <>{don.trendPercent >= 0 ? <TrendingUp aria-hidden className="h-5 w-5 text-emerald" /> : <TrendingDown aria-hidden className="h-5 w-5 text-red-700" />}{don.trendPercent > 0 ? "+" : ""}{don.trendPercent}%</>}
                  </dd>
                </div>
                <div><dt className="text-sm text-ink/70">Average donation</dt><dd className="font-display text-2xl font-medium tabular-nums text-forest">{formatCurrency(don.verified.average, "en")}</dd></div>
                <div><dt className="text-sm text-ink/70">Unpaid for over 24 hours</dt><dd className="font-display text-2xl font-medium tabular-nums text-forest">{formatNumber(don.pending.olderThan24h, "en")}</dd></div>
              </dl>
              <DonationsChart data={don.timeline} />
              {!don.reconciliation.ok && (
                <p role="alert" className="rounded-xl bg-gold-soft p-4 text-ink">
                  {don.reconciliation.driftCount} campaign or project {don.reconciliation.driftCount === 1 ? "total does" : "totals do"} not match the confirmed donation records. Please review before publishing any figures.
                </p>
              )}
            </div>
          )}
        </Panel>
      )}

      {(can("news:read") || can("notices:read")) && (
        <div className="grid gap-6 xl:grid-cols-2">
          {can("news:read") && (
            <RecentContentPanel<RecentNewsItem>
              id="recent-news-title" title="Recent news" icon={Newspaper} allTo="/admin/news" view={news}
              emptyText="No news has been written yet."
              toRow={(item) => ({ id: item.id, title: item.title.en, status: item.status, to: `/admin/news/${item.id}`, meta: `${cap(item.category)}${item.author ? ` · ${item.author}` : ""} · updated ${timeAgo(item.updatedAt)}` })}
            />
          )}
          {can("notices:read") && (
            <RecentContentPanel<RecentNoticeItem>
              id="recent-notices-title" title="Recent notices" icon={Bell} allTo="/admin/notices" view={notices}
              emptyText="No notices have been written yet."
              toRow={(item) => ({
                id: item.id, title: item.title.en, status: item.status, to: `/admin/notices/${item.id}`,
                meta: `${cap(item.category)}${item.deadline ? ` · deadline ${shortDate(item.deadline)}` : ""} · updated ${timeAgo(item.updatedAt)}`,
                flag: item.pinned ? <PinnedFlag /> : undefined,
              })}
            />
          )}
        </div>
      )}
    </div>
  );
}

function DashboardScreen() {
  const [refresh, setRefresh] = useState(0);
  return (
    <AdminShell
      title="Dashboard"
      actions={<Button variant="outline" size="sm" aria-label="Refresh the dashboard" onClick={() => setRefresh((v) => v + 1)} leftIcon={<RefreshCw aria-hidden className="h-4 w-4" />}><span className="hidden sm:inline">Refresh</span></Button>}
    >
      <DashboardContent refresh={refresh} />
    </AdminShell>
  );
}

/** Overview for administrators. Each section shows only what the signed-in role may read: the server decides, not this page. */
export default function AdminDashboardPage() {
  return (
    <>
      <Seo title="Administration" noIndex path="/admin" />
      <RequireAuth permission="dashboard:read"><DashboardScreen /></RequireAuth>
    </>
  );
}
