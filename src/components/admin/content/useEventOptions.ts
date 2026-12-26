import { useMemo } from "react";
import { useAsync } from "@/hooks/useAsync";
import { contentApi } from "@/services/adminContentService";
import type { AdminRecord } from "@/types/admin";

/** The events a photo can be linked to: most recently edited first. Skipped (no request) when `enabled` is false. */
export function useEventOptions(enabled: boolean) {
  const api = useMemo(() => contentApi<AdminRecord>("events"), []);
  return useAsync<{ value: string; label: string }[]>(
    async () => (enabled ? (await api.list({ limit: 100, sort: "updated" })).items.map((e) => ({ value: e.id, label: (e.title as { en?: string } | undefined)?.en ?? e.id })) : []),
    [api, enabled],
  );
}
