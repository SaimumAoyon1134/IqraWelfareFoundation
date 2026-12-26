import { fetchList } from "./api";
import type { PublicProject } from "@/types/api";

export const projectService = {
  /** GET /projects: published projects. (No project page exists yet; this is ready for one.) */
  getAll: () => fetchList<PublicProject[]>("/projects", []),
};
