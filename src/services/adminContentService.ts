import { api } from "./api";
import type { ContentAction, Paged, Pagination } from "@/types/admin";

interface Envelope<T> { data: T; pagination?: Pagination }

/**
 * The same eleven calls exist for every kind of content (news, notices, events...), so one helper serves them all.
 * Every call needs the signed-in administrator, and the server decides whether this person may do it.
 */
export function contentApi<T extends { id: string; status?: string }>(resource: string) {
  const base = `/${resource}`;
  const get = async (id: string): Promise<T> => (await api.get<Envelope<T>>(`${base}/manage/${id}`, { requiresAuth: true })).data.data;
  return {
    get,
    async list(params: Record<string, string | number | undefined>): Promise<Paged<T>> {
      const { data } = await api.get<Envelope<T[]>>(`${base}/manage`, { requiresAuth: true, params });
      return { items: data.data, pagination: data.pagination ?? { page: 1, limit: data.data.length, total: data.data.length, totalPages: 1 } };
    },
    async create(body: object): Promise<T> {
      return (await api.post<Envelope<T>>(base, body, { requiresAuth: true })).data.data;
    },
    async update(id: string, body: object): Promise<T> {
      return (await api.patch<Envelope<T>>(`${base}/${id}`, body, { requiresAuth: true })).data.data;
    },
    async remove(id: string): Promise<void> {
      await api.delete(`${base}/${id}`, { requiresAuth: true });
    },
    /** publish, unpublish, archive, ... Returns the item as it is afterwards. */
    async transition(id: string, action: ContentAction, body?: object): Promise<T> {
      const { data } = await api.patch<Envelope<T | null>>(`${base}/${id}/${action}`, body, { requiresAuth: true });
      return data.data && typeof data.data === "object" && "status" in data.data ? data.data : get(id);
    },
  };
}
