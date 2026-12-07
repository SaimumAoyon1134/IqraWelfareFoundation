import { useCallback, useMemo } from "react";
import { createResourceContext } from "./createResourceContext";
import { newsService } from "@/services/newsService";
import type { NewsItem, Notice } from "@/types/content";

const { Provider, useResource } = createResourceContext("News", newsService.getAll);
export const NewsProvider = Provider;

const EMPTY_NOTICES: Notice[] = [];

export function useNews() {
  const { data, loading, error, reload } = useResource();
  /** Newest first */
  const news = useMemo<NewsItem[]>(() => [...(data?.news ?? [])].sort((a, b) => b.date.localeCompare(a.date)), [data]);
  const notices = data?.notices ?? EMPTY_NOTICES;
  const getBySlug = useCallback((slug?: string) => news.find((n) => n.slug === slug), [news]);
  return useMemo(() => ({ news, notices, loading, error, reload, getBySlug }), [news, notices, loading, error, reload, getBySlug]);
}
