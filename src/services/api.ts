import axios, { AxiosError } from "axios";
import type { ApiResponse } from "@/types";

/** Central Axios instance. All services import this. */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 15_000,
  headers: { "Content-Type": "application/json" },
});

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

api.interceptors.response.use(
  (res) => res,
  (err: AxiosError<{ message?: string }>) =>
    Promise.reject(new ApiError(err.response?.data?.message ?? err.message, err.response?.status)),
);

/** True until a real backend URL is configured: services fall back to src/data mocks. */
export const USE_MOCK = !import.meta.env.VITE_API_BASE_URL;

/** Simulated latency in `npm run dev` only (so skeletons can be tested); no delay in production builds. */
export const mockDelay = <T,>(value: T, ms = 400) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(value), import.meta.env.DEV ? ms : 0));

/** GET a list/object from the backend, or return mock data when no backend is configured. */
export async function fetchResource<T>(path: string, mock: T): Promise<T> {
  if (USE_MOCK) return mockDelay(mock);
  const { data } = await api.get<ApiResponse<T>>(path);
  return data.data;
}
