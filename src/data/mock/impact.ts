import type { ImpactKey } from "@/types/content";

/**
 * PLACEHOLDER figures. Set `verified: true` only after the foundation confirms the real numbers;
 * until then the page shows a "placeholder" notice under the stats.
 */
export const IMPACT: { verified: boolean; stats: { key: ImpactKey; value: number }[] } = {
  verified: false,
  stats: [
    { key: "peopleHelped", value: 1200 },
    { key: "projects", value: 24 },
    { key: "volunteers", value: 85 },
    { key: "campaigns", value: 12 },
  ],
};
