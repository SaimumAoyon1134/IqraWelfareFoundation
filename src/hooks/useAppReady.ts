import { useEffect, useState } from "react";

const MIN_MS = 700;  // long enough to read as intentional, not a flash (0 with reduced motion)
const MAX_MS = 3000; // never block the app longer than this

/** Ready when fonts and the window load event are done (or MAX_MS passes), but not before MIN_MS. */
export function useAppReady(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const start = performance.now();
    const loaded = document.readyState === "complete"
      ? Promise.resolve()
      : new Promise<void>((res) => window.addEventListener("load", () => res(), { once: true }));
    const fonts: Promise<unknown> = document.fonts?.ready ?? Promise.resolve();
    const timeout = new Promise<void>((res) => setTimeout(res, MAX_MS));

    Promise.race([Promise.all([loaded, fonts]), timeout]).then(() => {
      const min = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : MIN_MS;
      const wait = Math.max(0, min - (performance.now() - start));
      setTimeout(() => { if (!cancelled) setReady(true); }, wait);
    });
    return () => { cancelled = true; };
  }, []);
  return ready;
}
