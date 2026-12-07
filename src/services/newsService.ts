import { fetchResource } from "./api";
import { cached } from "@/utils/cache";
import { NEWS } from "@/data/mock/news";
import { NOTICES } from "@/data/mock/notices";
import type { NewsItem, Notice } from "@/types/content";

export interface NewsBundle { news: NewsItem[]; notices: Notice[] }

export const newsService = {
  /** GET /news and GET /notices */
  getAll: () =>
    cached<NewsBundle>("news", async () => {
      const [news, notices] = await Promise.all([
        fetchResource<NewsItem[]>("/news", NEWS),
        fetchResource<Notice[]>("/notices", NOTICES),
      ]);
      return { news, notices };
    }),
};
