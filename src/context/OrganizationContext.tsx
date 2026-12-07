import { useMemo } from "react";
import { createResourceContext } from "./createResourceContext";
import { organizationService, type Impact } from "@/services/organizationService";
import type { HistoryMilestone, Member } from "@/types/content";

const { Provider, useResource } = createResourceContext("Organization", organizationService.getAll);
export const OrganizationProvider = Provider;

const NO_MEMBERS: Member[] = [];
const NO_HISTORY: HistoryMilestone[] = [];
const NO_IMPACT: Impact = { verified: false, stats: [] };

export function useOrganization() {
  const { data, loading, error, reload } = useResource();
  const members = data?.members ?? NO_MEMBERS;
  const history = data?.history ?? NO_HISTORY;
  const impact = data?.impact ?? NO_IMPACT;
  return useMemo(() => ({ members, history, impact, loading, error, reload }), [members, history, impact, loading, error, reload]);
}
