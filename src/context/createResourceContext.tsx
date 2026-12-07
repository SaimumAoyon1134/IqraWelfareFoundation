import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { clearCache } from "@/utils/cache";
import type { AsyncState } from "@/types";

export interface ResourceValue<T> extends AsyncState<T> {
  /** Starts the first load (no-op if already loaded or loading) */
  ensure: () => void;
  /** Clears the cache and fetches again */
  reload: () => void;
}

/**
 * Builds a Provider + hook pair for one backend resource.
 * Loading is LAZY: nothing is fetched until the first component calls the hook, so the
 * home page does not download news, gallery or donation data it does not show.
 * The result is shared by every consumer and cached by the service layer.
 */
export function createResourceContext<T>(name: string, fetcher: () => Promise<T>) {
  const Ctx = createContext<ResourceValue<T> | null>(null);
  Ctx.displayName = `${name}Context`;

  function Provider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<AsyncState<T>>({ data: null, loading: true, error: null });
    const started = useRef(false);

    const load = useCallback((force: boolean) => {
      if (started.current && !force) return;
      started.current = true;
      if (force) clearCache();
      setState((s) => ({ ...s, loading: true, error: null }));
      fetcher()
        .then((data) => setState({ data, loading: false, error: null }))
        .catch((e: unknown) => {
          started.current = false; // allow a retry when another page asks
          setState((s) => ({ data: s.data, loading: false, error: e instanceof Error ? e.message : "Unknown error" }));
        });
    }, []);

    const ensure = useCallback(() => load(false), [load]);
    const reload = useCallback(() => load(true), [load]);
    const value = useMemo(() => ({ ...state, ensure, reload }), [state, ensure, reload]);
    return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
  }

  function useResource(): ResourceValue<T> {
    const ctx = useContext(Ctx);
    if (!ctx) throw new Error(`The ${name} hook must be used inside <${name}Provider>`);
    const { ensure } = ctx;
    useEffect(() => { ensure(); }, [ensure]);
    return ctx;
  }

  return { Provider, useResource };
}
