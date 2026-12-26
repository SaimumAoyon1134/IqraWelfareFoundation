import { fetchList, fetchResource } from "./api";
import { cached } from "@/utils/cache";
import { MEMBERS } from "@/data/mock/members";
import { HISTORY } from "@/data/mock/history";
import { IMPACT } from "@/data/mock/impact";
import type { HistoryMilestone, ImpactKey, Member } from "@/types/content";

export interface Impact { verified: boolean; stats: { key: ImpactKey; value: number }[] }
export interface OrganizationBundle { members: Member[]; history: HistoryMilestone[]; impact: Impact }

export const organizationService = {
  /** GET /members, GET /history, GET /impact */
  getAll: () =>
    cached<OrganizationBundle>("organization", async () => {
      const [members, history, impact] = await Promise.all([
        fetchList<Member[]>("/organization-members", MEMBERS),
        fetchList<HistoryMilestone[]>("/history", HISTORY),
        fetchResource<Impact>("/impact", IMPACT),
      ]);
      return { members, history, impact };
    }),
};
