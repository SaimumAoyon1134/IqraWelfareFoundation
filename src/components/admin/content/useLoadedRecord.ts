import { useMemo } from "react";
import { useLocation } from "react-router-dom";
import { useAsync } from "@/hooks/useAsync";
import { contentApi } from "@/services/adminContentService";

/**
 * Loads the item for an edit screen. "new" means a blank form. Right after creating an item, the address changes
 * from /new to the item's own, and the saved copy arrives with the navigation so there is no second wait.
 */
export function useLoadedRecord<T extends { id: string; status?: string }>(resource: string, id: string) {
  const api = useMemo(() => contentApi<T>(resource), [resource]);
  const preloaded = (useLocation().state as { record?: T } | null)?.record;
  return useAsync<T | null>(() => {
    if (id === "new") return Promise.resolve(null);
    if (preloaded && preloaded.id === id) return Promise.resolve(preloaded);
    return api.get(id);
  }, [api, id]);
}
