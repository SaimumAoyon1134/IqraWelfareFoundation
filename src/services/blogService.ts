import { api, USE_MOCK } from "./api";
import { contentApi } from "./adminContentService";
import type { Language, Localized } from "@/types";
import type { Paged, Pagination } from "@/types/admin";
import type { AdminBlog, BlogArticle, BlogCard, BlogCategory, BlogSort, BlogStats } from "@/types/blog";

interface Envelope<T> { data: T; pagination?: Pagination }
export interface BlogQuery { lang: Language; page: number; limit: number; search?: string | undefined; category?: string | undefined; sort?: BlogSort; excludeFeatured?: "true" | undefined }

const EMPTY = { page: 1, limit: 1, total: 0, totalPages: 0 };
const auth = { requiresAuth: true } as const;

/**
 * Articles always come from the API: there is no sample fallback, so without a backend the blog is simply empty.
 * Nothing is kept in the site's memory cache either. The browser revalidates each answer, so an edit, an unpublish or a
 * deletion is visible on the next visit to the page.
 */
export const blogService = {
  async list(params: BlogQuery): Promise<Paged<BlogCard>> {
    if (USE_MOCK) return { items: [], pagination: EMPTY };
    const { data } = await api.get<Envelope<BlogCard[]>>("/blogs", { params });
    return { items: data.data, pagination: data.pagination ?? EMPTY };
  },
  async featured(lang: Language): Promise<BlogCard | null> {
    if (USE_MOCK) return null;
    return (await api.get<Envelope<BlogCard | null>>("/blogs/featured", { params: { lang } })).data.data;
  },
  async get(slug: string, lang: Language): Promise<BlogArticle> {
    return (await api.get<Envelope<BlogArticle>>(`/blogs/${encodeURIComponent(slug)}`, { params: { lang } })).data.data;
  },
  async categories(): Promise<BlogCategory[]> {
    if (USE_MOCK) return [];
    return (await api.get<Envelope<BlogCategory[]>>("/blog-categories")).data.data;
  },
};

export interface CategoryInput { name: Localized; slug?: string }

/** What the blog needs beyond the calls every content type shares (contentApi("blogs")). */
export const blogAdminService = {
  ...contentApi<AdminBlog>("blogs"),
  stats: async (): Promise<BlogStats> => (await api.get<Envelope<BlogStats>>("/blogs/manage/stats", auth)).data.data,
  setFeatured: async (id: string, featured: boolean): Promise<AdminBlog> => (await api.patch<Envelope<AdminBlog>>(`/blogs/${id}/featured`, { featured }, auth)).data.data,
  categories: async (): Promise<BlogCategory[]> => (await api.get<Envelope<BlogCategory[]>>("/blog-categories/manage", auth)).data.data,
  createCategory: async (body: CategoryInput): Promise<BlogCategory> => (await api.post<Envelope<BlogCategory>>("/blog-categories", body, auth)).data.data,
  updateCategory: async (id: string, body: Partial<CategoryInput>): Promise<BlogCategory> => (await api.patch<Envelope<BlogCategory>>(`/blog-categories/${id}`, body, auth)).data.data,
  deleteCategory: async (id: string): Promise<void> => { await api.delete(`/blog-categories/${id}`, auth); },
};
