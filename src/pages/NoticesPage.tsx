import { useMemo, useState } from "react";
import { AsyncContent, EmptyState, FilterChips, PageHero, Section, SkeletonGrid } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { NoticeCard } from "@/components/notices";
import { useNews } from "@/context/NewsContext";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/utils/cn";
import { columnsFor } from "@/utils/grid";
import type { NoticeType } from "@/types/content";

type Filter = "all" | NoticeType;
const TYPES: NoticeType[] = ["official", "event", "recruitment", "volunteer", "campaign", "important"];

export default function NoticesPage() {
  const { t } = useLanguage();
  const n = t.noticesPage;
  const { notices, loading, error, reload } = useNews();
  const [filter, setFilter] = useState<Filter>("all");

  // Pinned first, then newest.
  const sorted = useMemo(() => [...notices].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.date.localeCompare(a.date)), [notices]);
  const shown = useMemo(() => (filter === "all" ? sorted : sorted.filter((x) => x.type === filter)), [sorted, filter]);

  return (
    <>
      <Seo title={t.nav.notices} description={n.description} path="/notices" />
      <PageHero title={t.nav.notices} description={n.description} />
      <Section>
        <FilterChips
          label={n.filterLabel}
          value={filter}
          onChange={setFilter}
          options={[{ value: "all", label: n.all }, ...TYPES.map((x) => ({ value: x, label: n.types[x] }))]}
        />
        <p role="status" aria-live="polite" className="mt-6 text-sm text-ink/70">{n.results.replace("{count}", String(shown.length))}</p>
        <div className="mt-6">
          <AsyncContent loading={loading} error={error} onRetry={reload} skeleton={<SkeletonGrid count={6} columns="md:grid-cols-2 lg:grid-cols-3" />}>
            {shown.length === 0 ? (
              <EmptyState />
            ) : (
              <ul className={cn("grid gap-6", shown.length < 3 ? columnsFor(shown.length) : "md:grid-cols-2 lg:grid-cols-3")}>
                {shown.map((x) => <li key={x.id} className="flex"><NoticeCard notice={x} /></li>)}
              </ul>
            )}
          </AsyncContent>
        </div>
      </Section>
    </>
  );
}
