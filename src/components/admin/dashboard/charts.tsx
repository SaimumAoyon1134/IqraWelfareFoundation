import { formatCurrency, formatNumber } from "@/utils/format";
import type { StatusCounts } from "@/types/api";

// ------------------------------------------------------------------ stacked bars: content by status
const SEGMENTS = [
  { key: "published", label: "Published", cls: "bg-emerald" },
  { key: "pendingReview", label: "Pending review", cls: "bg-gold" },
  { key: "draft", label: "Draft", cls: "bg-forest/35" },
  { key: "archived", label: "Archived", cls: "bg-ink/25" },
] as const;

export interface StatusRow { key: string; label: string; counts: StatusCounts }

/** One bar per content type, split by status. Bar length compares types with each other. Also readable as a table. */
export function ContentStatusChart({ rows }: { rows: StatusRow[] }) {
  const max = Math.max(1, ...rows.map((r) => r.counts.total));
  return (
    <figure>
      <ul aria-label="Colour key" className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink/75">
        {SEGMENTS.map((s) => (
          <li key={s.key} className="flex items-center gap-2"><span aria-hidden className={`h-3 w-3 rounded-sm ${s.cls}`} />{s.label}</li>
        ))}
      </ul>
      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.key} className="grid grid-cols-[5.5rem_minmax(0,1fr)_2rem] items-center gap-3 sm:grid-cols-[7rem_minmax(0,1fr)_2.5rem]">
            <span className="truncate text-sm font-medium text-ink/80">{r.label}</span>
            <div className="h-6 rounded-full bg-mist">
              <div
                role="img"
                aria-label={`${r.label}: ${SEGMENTS.map((s) => `${r.counts[s.key]} ${s.label.toLowerCase()}`).join(", ")}`}
                className="flex h-full overflow-hidden rounded-full"
                style={{ width: `${Math.max(r.counts.total > 0 ? 4 : 0, (r.counts.total / max) * 100)}%` }}
              >
                {SEGMENTS.map((s) => (r.counts[s.key] > 0 ? <div key={s.key} className={s.cls} style={{ flexGrow: r.counts[s.key], flexBasis: 0 }} /> : null))}
              </div>
            </div>
            <span className="text-right text-sm font-semibold tabular-nums text-forest">{formatNumber(r.counts.total, "en")}</span>
          </div>
        ))}
      </div>
      {/* The wrapper is what hides it: a table ignores the 1px width of sr-only and would widen the page. */}
      <div className="sr-only">
      <table>
        <caption>Content by status</caption>
        <thead><tr><th>Type</th>{SEGMENTS.map((s) => <th key={s.key}>{s.label}</th>)}<th>Total</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key}><th>{r.label}</th>{SEGMENTS.map((s) => <td key={s.key}>{r.counts[s.key]}</td>)}<td>{r.counts.total}</td></tr>
          ))}
        </tbody>
      </table>
      </div>
    </figure>
  );
}

// ------------------------------------------------------------------ donut: what is published
export interface Slice { label: string; value: number }
const PALETTE = ["#14532d", "#16a34a", "#d4a017", "#0f766e", "#a16207", "#4d7c0f", "#64748b"];

export function DonutChart({ slices, centerLabel }: { slices: Slice[]; centerLabel: string }) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const R = 44;
  const C = 2 * Math.PI * R;
  let offset = 0;
  return (
    <figure className="flex flex-col items-center gap-5 sm:flex-row lg:flex-col 2xl:flex-row">
      <svg viewBox="0 0 120 120" role="img" aria-label={`${centerLabel}: ${total}. ${slices.map((s) => `${s.label} ${s.value}`).join(", ")}`} className="h-40 w-40 shrink-0">
        <circle cx="60" cy="60" r={R} fill="none" stroke="#eef4ef" strokeWidth="18" />
        {slices.map((s, i) => {
          const len = (s.value / total) * C;
          const el = (
            <circle
              key={s.label}
              cx="60" cy="60" r={R} fill="none" stroke={PALETTE[i % PALETTE.length] ?? "#64748b"} strokeWidth="18"
              strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-offset} transform="rotate(-90 60 60)"
            />
          );
          offset += len;
          return el;
        })}
        <text x="60" y="58" textAnchor="middle" fontSize="22" fontWeight="700" fill="#14532d">{formatNumber(total, "en")}</text>
        <text x="60" y="74" textAnchor="middle" fontSize="9" fill="#1f2937" opacity="0.7">{centerLabel}</text>
      </svg>
      <ul className="w-full space-y-1.5 text-sm">
        {slices.map((s, i) => (
          <li key={s.label} className="flex items-center gap-2">
            <span aria-hidden className="h-3 w-3 shrink-0 rounded-sm" style={{ backgroundColor: PALETTE[i % PALETTE.length] }} />
            <span className="flex-1 text-ink/80">{s.label}</span>
            <span className="font-semibold tabular-nums text-forest">{formatNumber(s.value, "en")}</span>
            <span className="w-10 text-right tabular-nums text-ink/70">{Math.round((s.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

// ------------------------------------------------------------------ bars over time: confirmed donations per day
const dayLabel = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

export function DonationsChart({ data }: { data: { date: string; amount: number }[] }) {
  const W = 600, H = 180, TOP = 18, BOTTOM = 22;
  const max = Math.max(1, ...data.map((d) => d.amount));
  const slot = W / Math.max(1, data.length);
  const barW = slot * 0.68;
  const total = data.reduce((sum, d) => sum + d.amount, 0);
  const label = (i: number) => dayLabel(data[i]?.date ?? "");
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Confirmed donations per day over the last ${data.length} days, ${formatCurrency(total, "en")} in total`} className="h-auto w-full">
        <line x1="0" x2={W} y1={H - BOTTOM} y2={H - BOTTOM} stroke="#14532d" strokeOpacity="0.2" />
        {data.map((d, i) => {
          const h = d.amount === 0 ? 0 : Math.max(2, (d.amount / max) * (H - TOP - BOTTOM));
          return (
            <rect key={d.date} x={i * slot + (slot - barW) / 2} y={H - BOTTOM - h} width={barW} height={h} rx="2" fill="#16a34a">
              <title>{`${dayLabel(d.date)}: ${formatCurrency(d.amount, "en")}`}</title>
            </rect>
          );
        })}
        <text x="0" y="11" fontSize="11" fill="#1f2937" opacity="0.7">{formatCurrency(max, "en")}</text>
        <text x="0" y={H - 6} fontSize="11" fill="#1f2937" opacity="0.7">{label(0)}</text>
        <text x={W / 2} y={H - 6} fontSize="11" textAnchor="middle" fill="#1f2937" opacity="0.7">{label(Math.floor(data.length / 2))}</text>
        <text x={W} y={H - 6} fontSize="11" textAnchor="end" fill="#1f2937" opacity="0.7">{label(data.length - 1)}</text>
      </svg>
    </figure>
  );
}
