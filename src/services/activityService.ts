import { fetchResource } from "./api";
import { cached } from "@/utils/cache";
import { ACTIVITIES } from "@/data/mock/activities";
import type { Activity } from "@/types/content";

export const activityService = {
  /** GET /activities */
  getAll: () => cached<Activity[]>("activities", () => fetchResource("/activities", ACTIVITIES)),
};
