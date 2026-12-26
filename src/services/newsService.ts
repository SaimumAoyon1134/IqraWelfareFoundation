import { fetchList } from "./api";
import { cached } from "@/utils/cache";
import { NEWS } from "@/data/mock/news";
import { NOTICES } from "@/data/mock/notices";
import type { NewsItem, Notice } from "@/types/content";

export interface NewsBundle { news: NewsItem[]; notices: Notice[] }

export const newsService = {
  /** GET /news and GET /notices */
  getAll: () =>
    cached<NewsBundle>("news", async () => {
      const [news, events, notices] = await Promise.all([
        fetchList<NewsItem[]>("/news", NEWS),
        fetchList<NewsItem[]>("/events", []), // events are a separate endpoint; they already carry category "event"
        fetchList<Notice[]>("/notices", NOTICES),
      ]);
      return { news: [...news, ...events], notices };
    }),
};
