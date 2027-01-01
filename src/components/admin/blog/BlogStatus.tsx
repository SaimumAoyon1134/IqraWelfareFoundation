import { StatusPill } from "@/components/admin/dashboard/Panel";
import type { AdminBlog } from "@/types/blog";

/** "1 Mar 2027, 09:00" in Bangladesh time. */
export const moment = (iso?: string): string =>
  iso ? new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" }) : "";

export function BlogStatusPill({ blog }: { blog: Pick<AdminBlog, "status" | "scheduled"> }) {
  if (!blog.scheduled) return <StatusPill status={blog.status} />;
  return <span className="inline-flex shrink-0 items-center rounded-lg bg-gold-soft px-2 py-0.5 text-xs font-semibold text-gold-deep ring-1 ring-inset ring-gold/40">Scheduled</span>;
}
