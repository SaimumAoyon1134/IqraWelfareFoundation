import { useCallback, useEffect, useRef, useState } from "react";
import { blogService, type BlogQuery } from "@/services/blogService";
import type { BlogCard } from "@/types/blog";

export const PAGE_SIZE = 9;
type Filters = Omit<BlogQuery, "page" | "limit">;
interface State { items: BlogCard[]; total: number; totalPages: number; loading: boolean; failed: boolean }

/**
 * The article grid with "Load more". `pages` is how many pages are open: it lives in the address, so a refresh or the
 * back button brings the same articles back. Only pages not loaded yet are requested, and an answer that arrives after
 * the filters changed is ignored.
 */
export function useBlogList(filters: Filters, pages: number) {
  const key = JSON.stringify(filters);
  const [state, setState] = useState<State>({ items: [], total: 0, totalPages: 0, loading: true, failed: false });
  const [attempt, setAttempt] = useState(0);
  const loaded = useRef({ key: "", pages: 0 });

  useEffect(() => {
    let current = true;
    const more = loaded.current.key === key && loaded.current.pages > 0 && pages > loaded.current.pages;
    if (loaded.current.key === key && loaded.current.pages === pages) return;
    const first = more ? loaded.current.pages + 1 : 1;
    const wanted = Array.from({ length: pages - first + 1 }, (_, i) => first + i);
    setState((s) => ({ ...s, loading: true, failed: false }));
    Promise.all(wanted.map((page) => blogService.list({ ...(JSON.parse(key) as Filters), page, limit: PAGE_SIZE })))
      .then((answers) => {
        if (!current) return;
        loaded.current = { key, pages };
        const last = answers[answers.length - 1]!.pagination;
        const fresh = answers.flatMap((a) => a.items);
        setState((s) => {
          const before = more ? s.items : [];
          // An article published in between shifts the pages: never show the same one twice.
          const items = [...before, ...fresh.filter((f, i) => !before.some((b) => b.id === f.id) && fresh.findIndex((x) => x.id === f.id) === i)];
          return { items, total: last.total, totalPages: last.totalPages, loading: false, failed: false };
        });
      })
      .catch(() => { if (current) setState((s) => ({ ...s, loading: false, failed: true })); });
    return () => { current = false; };
  }, [key, pages, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  /** True while the items on screen belong to earlier filters */
  const stale = state.loading && loaded.current.key !== key;
  return { ...state, stale, retry };
}
