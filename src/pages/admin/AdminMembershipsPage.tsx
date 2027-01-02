import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BadgeCheck, CircleX, Clock, FileText, PenTool, RefreshCw, Search, Users, type LucideIcon } from "lucide-react";
import { Button, inputClass } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { AdminShell } from "@/components/admin/AdminShell";
import { RequireAuth } from "@/components/admin/RequireAuth";
import { moment } from "@/components/admin/blog/BlogStatus";
import { Panel, PanelEmpty, PanelError, PanelSkeleton } from "@/components/admin/dashboard/Panel";
import { ApplicationPill, EmailPill } from "@/components/admin/membership/MembershipStatus";
import { useAsync } from "@/hooks/useAsync";
import { useAuth } from "@/hooks/useAuth";
import { membershipAdminService } from "@/services/membershipService";
import type { ApplicationRow, ApplicationStatus, MembershipSummary } from "@/types/membership";
import { cn } from "@/utils/cn";

const PAGE_SIZE = 20;
const CARDS: { key: keyof MembershipSummary; label: string; icon: LucideIcon; status: string }[] = [
  { key: "total", label: "Total applications", icon: FileText, status: "" },
  { key: "pending", label: "Pending applications", icon: Clock, status: "PENDING" },
  { key: "approved", label: "Approved members", icon: BadgeCheck, status: "APPROVED" },
  { key: "rejected", label: "Rejected applications", icon: CircleX, status: "REJECTED" },
];
const STATUSES: ApplicationStatus[] = ["PENDING", "APPROVED", "REJECTED"];

function Body({ refresh }: { refresh: number }) {
  // The filters live in the address, so the back button returns to the same list after opening an application.
  const [params, setParams] = useSearchParams();
  const q = (params.get("q") ?? "").slice(0, 100);
  const status = STATUSES.find((s) => s === params.get("status"));
  const sort = params.get("sort") === "oldest" ? "oldest" : "newest";
  const page = Math.max(1, Math.floor(Number(params.get("page"))) || 1);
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

  const summary = useAsync(() => membershipAdminService.summary(), [refresh]);
  const list = useAsync(() => membershipAdminService.list({ page, limit: PAGE_SIZE, sort, status, search: q || undefined }), [page, sort, status, q, refresh]);
  const data = list.data;
  useEffect(() => { if (data && data.items.length === 0 && page > 1) update({ page: String(Math.max(1, data.pagination.totalPages)) }); }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  const name = (a: ApplicationRow) => (
    <Link to={`/admin/memberships/${a.id}`} className="block min-w-0 font-semibold text-forest hover:underline">
      <span className="wrap-anywhere">{a.fullName}</span>{a.membershipId && <span className="block text-sm font-normal tabular-nums text-ink/70">{a.membershipId}</span>}
    </Link>
  );
  const pills = (a: ApplicationRow) => <span className="flex flex-wrap gap-1.5"><ApplicationPill status={a.status} />{a.status !== "PENDING" && a.emailStatus !== "SENT" && <EmailPill status={a.emailStatus} />}</span>;
  const open = (a: ApplicationRow) => <Button to={`/admin/memberships/${a.id}`} size="sm" variant={a.status === "PENDING" ? "primary" : "outline"}>{a.status === "PENDING" ? "Review" : "Open"}</Button>;

  return (
    <div className="space-y-5">
      <ul className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
        {CARDS.map(({ key, label, icon: Icon, status: filter }) => (
          <li key={key}>
            <button type="button" aria-pressed={(status ?? "") === filter} onClick={() => update({ status: filter })} className={cn("flex w-full items-center gap-3 rounded-2xl bg-white p-4 text-left shadow-soft ring-1 transition-shadow hover:shadow-lift", (status ?? "") === filter ? "ring-forest/50" : "ring-forest/10")}>
              <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-xl", key === "pending" && summary.data?.pending ? "bg-gold-soft text-gold-deep" : "bg-mist text-forest")}><Icon aria-hidden className="h-5 w-5" /></span>
              <span><span className="block font-display text-2xl font-medium tabular-nums text-forest">{summary.data ? summary.data[key] : summary.error ? "—" : "…"}</span><span className="text-sm text-ink/70">{label}</span></span>
            </button>
          </li>
        ))}
      </ul>

      <div className="grid gap-3 rounded-2xl bg-white p-4 shadow-soft ring-1 ring-forest/10 sm:grid-cols-2 sm:p-5 xl:grid-cols-[minmax(0,2fr)_repeat(2,minmax(0,1fr))]">
        <div className="relative sm:col-span-2 xl:col-span-1">
          <label htmlFor="applications-search" className="sr-only">Search applications</label>
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink/70" />
          <input id="applications-search" type="search" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Name, email, mobile or transaction ID" className={cn(inputClass, "pl-10")} />
        </div>
        <div>
          <label htmlFor="applications-status" className="sr-only">Status</label>
          <select id="applications-status" value={status ?? ""} onChange={(e) => update({ status: e.target.value })} className={inputClass}>
            <option value="">All statuses</option><option value="PENDING">Pending</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option>
          </select>
        </div>
        <div>
          <label htmlFor="applications-sort" className="sr-only">Sort by application date</label>
          <select id="applications-sort" value={sort} onChange={(e) => update({ sort: e.target.value === "oldest" ? "oldest" : "" })} className={inputClass}>
            <option value="newest">Newest first</option><option value="oldest">Oldest first</option>
          </select>
        </div>
      </div>

      <Panel
        id="applications-title" title={data ? `${data.pagination.total} ${data.pagination.total === 1 ? "application" : "applications"}${q || status ? " found" : ""}` : "Applications"}
        action={q || status ? <Button size="sm" variant="ghost" onClick={() => setParams({}, { replace: true })}>Clear the filters</Button> : undefined}
      >
        {list.loading && !data ? <PanelSkeleton rows={6} /> : list.error ? <PanelError message={list.error} onRetry={list.retry} /> : !data || data.items.length === 0 ? (
          q || status ? <PanelEmpty icon={Search}>Nothing matches these filters.</PanelEmpty> : <PanelEmpty icon={Users}>No applications yet. They appear here as soon as someone applies on the website.</PanelEmpty>
        ) : (
          <div aria-busy={list.loading} className={cn(list.loading && "opacity-60")}>
            <div className="hidden overflow-x-auto xl:block">
              <table className="w-full text-left">
                <thead className="border-b border-forest/15 text-sm text-ink/70">
                  <tr>{["Applied", "Applicant", "Mobile", "Email", "Transaction ID", "Status", "Actions"].map((h) => <th key={h} scope="col" className="whitespace-nowrap px-2 pb-3 font-semibold first:pl-0">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-forest/10">
                  {data.items.map((a) => (
                    <tr key={a.id}>
                      <td className="whitespace-nowrap py-3 pr-2 text-sm">{moment(a.applicationDate)}</td>
                      <td className="min-w-40 px-2 py-3">{name(a)}</td>
                      <td className="whitespace-nowrap px-2 py-3 text-sm tabular-nums">{a.mobileNumber}</td>
                      <td className="max-w-56 px-2 py-3 text-sm wrap-anywhere">{a.email}</td>
                      <td className="whitespace-nowrap px-2 py-3 font-mono text-sm">{a.transactionId}</td>
                      <td className="px-2 py-3">{pills(a)}</td>
                      <td className="py-2 pl-2">{open(a)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="divide-y divide-forest/10 xl:hidden">
              {data.items.map((a) => (
                <li key={a.id} className="flex flex-wrap items-start justify-between gap-3 py-4">
                  <div className="min-w-0 flex-1 basis-52 space-y-1">
                    {name(a)}
                    <p className="text-sm tabular-nums text-ink/75">{a.mobileNumber}</p>
                    <p className="text-sm text-ink/75 wrap-anywhere">{a.email}</p>
                    <p className="text-sm text-ink/75">TrxID <span className="font-mono text-ink">{a.transactionId}</span></p>
                    <p className="text-sm text-ink/70">{moment(a.applicationDate)}</p>
                    <div className="pt-1">{pills(a)}</div>
                  </div>
                  {open(a)}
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
    </div>
  );
}

function Screen() {
  const { can } = useAuth();
  const [refresh, setRefresh] = useState(0);
  return (
    <AdminShell
      title="Membership Management"
      actions={
        <>
          <Button variant="outline" size="sm" className="max-sm:hidden" onClick={() => setRefresh((n) => n + 1)} leftIcon={<RefreshCw aria-hidden className="h-4 w-4" />}>Refresh</Button>
          {can("memberships:settings") && <Button to="/admin/memberships/signatures" variant="outline" size="sm" leftIcon={<PenTool aria-hidden className="h-4 w-4" />}><span className="max-sm:sr-only">Signatures</span></Button>}
        </>
      }
    >
      <Body refresh={refresh} />
    </AdminShell>
  );
}

export default function AdminMembershipsPage() {
  return (<><Seo title="Membership Management" noIndex path="/admin/memberships" /><RequireAuth permission="memberships:read"><Screen /></RequireAuth></>);
}
