import { useCallback, useEffect, useRef, useState } from "react";
import type { AsyncState } from "@/types";

/** Reusable loading/error/data handling for service calls. */
export function useAsync<T>(fn: (signal: AbortSignal) => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<AsyncState<T>>({ data: null, loading: true, error: null });
  const fnRef = useRef(fn);
  fnRef.current = fn;

  const run = useCallback(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    fnRef
      .current(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return; // a newer request replaced this one: its late answer must not overwrite the newer
        setState({ data, loading: false, error: null });
      })
      .catch((e: unknown) => {
        if (controller.signal.aborted) return;
        setState({ data: null, loading: false, error: e instanceof Error ? e.message : "Unknown error" });
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => run(), [run]);
  return { ...state, retry: run };
}
