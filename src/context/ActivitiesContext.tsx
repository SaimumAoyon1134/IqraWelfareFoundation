import { useCallback, useMemo } from "react";
import { createResourceContext } from "./createResourceContext";
import { activityService } from "@/services/activityService";
import type { Activity } from "@/types/content";

const { Provider, useResource } = createResourceContext("Activities", activityService.getAll);
export const ActivitiesProvider = Provider;

const EMPTY: Activity[] = [];

export function useActivities() {
  const { data, loading, error, reload } = useResource();
  const activities = data ?? EMPTY;
  const getBySlug = useCallback((slug?: string) => activities.find((a) => a.slug === slug), [activities]);
  return useMemo(() => ({ activities, loading, error, reload, getBySlug }), [activities, loading, error, reload, getBySlug]);
}
