import axios, { AxiosError } from "axios";
import type { ApiResponse } from "@/types";

declare module "axios" {
  interface AxiosRequestConfig {
    /** Send the signed-in administrator's Firebase token with this request. */
    requiresAuth?: boolean;
  }
}

const API_ROOT = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");

/** True until a backend URL is configured: services then fall back to the sample data in src/data/mock. */
export const USE_MOCK = API_ROOT === "";

/** Central Axios instance. All services import this. */
export const api = axios.create({
  baseURL: `${API_ROOT}/api/v1`,
  timeout: 15_000,
  headers: { "Content-Type": "application/json" },
});

/** A failed API call in one predictable shape. `code` is the backend's machine-readable code (e.g. "MFA_REQUIRED"). */
export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public code?: string,
    public errors: { field?: string; message: string }[] = [],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// ---- admin sign-in plumbing (the auth module registers itself here) ----
let tokenProvider: (() => Promise<string | null>) | null = null;
export const setTokenProvider = (fn: (() => Promise<string | null>) | null) => { tokenProvider = fn; };
/** Hooks the auth module can set to react to server answers. */
export const apiEvents: { onReauthRequired?: () => void } = {};

api.interceptors.request.use(async (config) => {
  if (config.requiresAuth && tokenProvider) {
    const token = await tokenProvider(); // Firebase refreshes it automatically when it is about to expire
    if (token) config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});

interface ErrorBody { message?: string; code?: string; errors?: { field?: string; message: string }[] }

api.interceptors.response.use(
  (res) => res,
  (err: AxiosError<ErrorBody>) => {
    if (!err.response) return Promise.reject(new ApiError("Could not reach the server", undefined, "NETWORK"));
    const { status, data } = err.response;
    if (status === 401 && data?.code === "REAUTH_REQUIRED") apiEvents.onReauthRequired?.();
    return Promise.reject(new ApiError(data?.message ?? err.message, status, data?.code, data?.errors ?? []));
  },
);

/** Simulated latency in `npm run dev` only (so skeletons can be tested); no delay in production builds. */
export const mockDelay = <T,>(value: T, ms = 400) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(value), import.meta.env.DEV ? ms : 0));

/** GET one resource, or return the mock when no backend is configured. */
export async function fetchResource<T>(path: string, mock: T): Promise<T> {
  if (USE_MOCK) return mockDelay(mock);
  const { data } = await api.get<ApiResponse<T>>(path);
  return data.data;
}

/** The backend paginates lists (max 100). The site shows whole lists, so it asks for the maximum page. */
export async function fetchList<T>(path: string, mock: T): Promise<T> {
  if (USE_MOCK) return mockDelay(mock);
  const { data } = await api.get<ApiResponse<T>>(path, { params: { limit: 100 } });
  return data.data;
}
