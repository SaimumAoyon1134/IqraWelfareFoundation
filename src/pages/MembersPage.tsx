import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Download } from "lucide-react";
import { PublicMemberCard } from "@/components/membership";
import { Button, EmptyState, ErrorState, PageHero, SearchInput, Section, Skeleton } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { useAsync } from "@/hooks/useAsync";
import { useLanguage } from "@/hooks/useLanguage";
import { membershipService } from "@/services/membershipService";
import { formatNumber } from "@/utils/format";

const PAGE_SIZE = 12;
const GRID = "grid gap-6 sm:grid-cols-2 lg:grid-cols-3";

export default function MembersPage() {
  const { t, language } = useLanguage();
  const m = t.members;
  const num = (n: number) => formatNumber(n, language);
  // The search and page live in the address, so refresh, back and shared links keep them.
  const [params, setParams] = useSearchParams();
  const search = (params.get("q") ?? "").slice(0, 100);
  const page = Math.max(1, Math.floor(Number(params.get("page"))) || 1);
  const go = (q: string, p: number) => setParams({ ...(q && { q }), ...(p > 1 && { page: String(p) }) }, { replace: p === 1 });

  const [typed, setTyped] = useState(search);
  useEffect(() => setTyped(search), [search]);
  useEffect(() => {
    if (typed.trim() === search) return;
    const timer = window.setTimeout(() => go(typed.trim(), 1), 350);
    return () => window.clearTimeout(timer);
  }); // every render on purpose: a waiting search must never act on an older address

  const total = useAsync(() => membershipService.members({ limit: 1 }), []);
  const list = useAsync(() => membershipService.members({ page, limit: PAGE_SIZE, search: search || undefined }), [page, search]);
  const data = list.data;
  useEffect(() => { if (data && data.items.length === 0 && page > 1) go(search, Math.max(1, data.pagination.totalPages)); }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  const [pdf, setPdf] = useState<"idle" | "working" | "failed">("idle");
  const download = async () => {
    setPdf("working");
    try { await membershipService.downloadDirectory(); setPdf("idle"); } catch { setPdf("failed"); }
  };
  const turn = (p: number) => { go(search, p); document.getElementById("members-list")?.scrollIntoView({ block: "start" }); };

  return (
    <>
      <Seo title={m.title} description={m.text} path="/members" />
      <PageHero title={m.title} description={m.text} />
      <Section id="members-list" className="scroll-mt-20">
        <h2 className="sr-only">{m.listTitle}</h2>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <SearchInput value={typed} onChange={setTyped} label={m.search} placeholder={m.search} clearLabel={m.clear} />
          <Button variant="outline" disabled={pdf === "working"} onClick={() => void download()} leftIcon={<Download aria-hidden className="h-5 w-5" />}>{pdf === "working" ? m.preparing : m.download}</Button>
        </div>
        {pdf === "failed" && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-4 font-medium text-red-800">{m.downloadFailed}</p>}
        <p role="status" aria-live="polite" className="mt-6 min-h-6 text-ink/75">
          {search ? (data ? m.results.replace("{count}", num(data.pagination.total)) : "") : total.data && total.data.pagination.total > 0 ? m.total.replace("{count}", num(total.data.pagination.total)) : ""}
        </p>

        <div className="mt-6" aria-busy={list.loading}>
          {list.loading && !data ? (
            <ul aria-hidden className={GRID}>{Array.from({ length: 6 }, (_, i) => <li key={i}><Skeleton className="h-36 w-full rounded-2xl" /></li>)}</ul>
          ) : list.error ? (
            <ErrorState message={m.error} onRetry={list.retry} />
          ) : !data || data.items.length === 0 ? (
            <div className="space-y-5 text-center">
              <EmptyState message={search ? m.noResults : m.empty} />
              {search ? <Button variant="outline" size="sm" onClick={() => { setTyped(""); go("", 1); }}>{m.clear}</Button> : <Button to="/membership">{t.membership.cta}</Button>}
            </div>
          ) : (
            <>
              <ul className={GRID}>
                {data.items.map((x, i) => (
                  <motion.li key={x.membershipId} className="flex" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.5, delay: (i % 3) * 0.07, ease: [0.22, 1, 0.36, 1] }}>
                    <PublicMemberCard member={x} />
                  </motion.li>
                ))}
              </ul>
              {data.pagination.totalPages > 1 && (
                <nav aria-label={m.pages} className="mt-10 flex flex-wrap items-center justify-center gap-4">
                  <Button variant="outline" size="sm" disabled={page <= 1 || list.loading} onClick={() => turn(page - 1)}>{m.previous}</Button>
                  <p className="text-ink/75">{m.pageOf.replace("{page}", num(page)).replace("{pages}", num(data.pagination.totalPages))}</p>
                  <Button variant="outline" size="sm" disabled={page >= data.pagination.totalPages || list.loading} onClick={() => turn(page + 1)}>{m.next}</Button>
                </nav>
              )}
            </>
          )}
        </div>
      </Section>
      <Section tone="mist" labelledBy="join-title">
        <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl"><h2 id="join-title" className="text-h2 text-forest">{m.joinTitle}</h2><p className="text-lead mt-3 text-ink/75">{t.membership.heroText}</p></div>
          <Button to="/membership" size="lg" className="shrink-0">{t.membership.cta}</Button>
        </div>
      </Section>
    </>
  );
}
