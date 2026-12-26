import { api } from "./api";
import type { ApiResponse } from "@/types";
import type { AdminProfile } from "@/types/api";

/** The backend decides WHETHER someone is an administrator and WHAT they may do. Firebase only proves who they are. */
export const authService = {
  /** POST /auth/session: once, right after signing in. Audited by the server. */
  async createSession(): Promise<AdminProfile> {
    const { data } = await api.post<ApiResponse<AdminProfile>>("/auth/session", undefined, { requiresAuth: true });
    return data.data;
  },
  /** GET /auth/me: for a session restored on page load. */
  async getMe(): Promise<AdminProfile> {
    const { data } = await api.get<ApiResponse<AdminProfile>>("/auth/me", { requiresAuth: true });
    return data.data;
  },
  /** POST /auth/logout: ends every session of this administrator. */
  async logout(): Promise<void> {
    await api.post("/auth/logout", undefined, { requiresAuth: true });
  },
};
