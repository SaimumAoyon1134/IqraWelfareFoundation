import { lazy, type ComponentType } from "react";

const RELOADED_AT = "iqra:chunk-reload";
/** One automatic reload per this window, so a file that is really missing shows the error instead of looping. */
const RELOAD_WINDOW_MS = 30_000;

function mayReload(): boolean {
  try {
    if (Date.now() - Number(sessionStorage.getItem(RELOADED_AT) ?? 0) < RELOAD_WINDOW_MS) return false;
    sessionStorage.setItem(RELOADED_AT, String(Date.now()));
    return true;
  } catch {
    return false; // storage blocked: without a guard a reload could loop
  }
}

/**
 * React.lazy for pages. After a new version is published, a tab opened before it asks for files that no longer
 * exist; reloading picks up the new version. The loader stays on screen until the reload happens.
 */
// `any` props, exactly as React.lazy declares it: pages may take props.
export function lazyPage<T extends ComponentType<any>>(load: () => Promise<{ default: T }>) {
  return lazy(() =>
    load().catch((err: unknown) => {
      if (!mayReload()) throw err;
      window.location.reload();
      return new Promise<never>(() => undefined);
    }),
  );
}

/** Chrome, Firefox and Safari each word this differently. */
export const isChunkError = (err: Error): boolean =>
  /dynamically imported module|Importing a module script failed|Unable to preload CSS/i.test(err.message);
