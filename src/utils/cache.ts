const store = new Map<string, { value: unknown; expires: number }>();
const inflight = new Map<string, Promise<unknown>>();

/** In-memory cache with TTL and in-flight de-duplication (two callers share one request). */
export function cached<T>(key: string, fn: () => Promise<T>, ttlMs = 5 * 60_000): Promise<T> {
  const hit = store.get(key);
  if (hit && hit.expires > Date.now()) return Promise.resolve(hit.value as T);
  const pending = inflight.get(key);
  if (pending) return pending as Promise<T>;
  const request = fn()
    .then((value) => { store.set(key, { value, expires: Date.now() + ttlMs }); return value; })
    .finally(() => inflight.delete(key));
  inflight.set(key, request);
  return request;
}

export const clearCache = () => store.clear();
