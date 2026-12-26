import { api } from "./api";
import type { ApiResponse } from "@/types";
import type { DashboardOverview, DonationsSummary, PendingApprovals, RecentNewsItem, RecentNoticeItem } from "@/types/api";

const get = async <T,>(path: string, params?: Record<string, unknown>): Promise<T> =>
  (await api.get<ApiResponse<T>>(`/dashboard/${path}`, { requiresAuth: true, params })).data.data;

/** Administrator endpoints. Each answers 403 unless the signed-in role may read that data. */
export const dashboardService = {
  overview: () => get<DashboardOverview>("overview"),
  recentNews: (limit = 5) => get<RecentNewsItem[]>("recent-news", { limit }),
  recentNotices: (limit = 5) => get<RecentNoticeItem[]>("recent-notices", { limit }),
  recentEvents: (limit = 5) => get<unknown[]>("recent-events", { limit }),
  pendingApprovals: (limit = 8) => get<PendingApprovals>("pending-approvals", { limit }),
  donationsSummary: () => get<DonationsSummary>("donations-summary"),
  projectsSummary: () => get<unknown>("projects-summary"),
  activitiesSummary: () => get<unknown>("activities-summary"),
};
