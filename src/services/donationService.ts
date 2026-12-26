import { api, ApiError, fetchList, fetchResource, USE_MOCK } from "./api";
import { cached } from "@/utils/cache";
import { CAMPAIGNS } from "@/data/mock/campaigns";
import { DONATION_METHODS } from "@/data/donation";
import type { Campaign, DonationMethod } from "@/types/content";
import type { ApiResponse } from "@/types";
import type { CheckoutInput, CheckoutResult, DonationStats, DonationStatus, PublicDonation } from "@/types/api";

export interface DonationBundle { campaigns: Campaign[]; methods: DonationMethod[] }

/** Only the payment provider's own address may receive the donor. */
const isGatewayUrl = (raw: string): boolean => {
  try {
    const u = new URL(raw);
    return u.protocol === "https:" && (u.hostname === "sslcommerz.com" || u.hostname.endsWith(".sslcommerz.com"));
  } catch {
    return false;
  }
};

export const donationService = {
  /** GET /donation-campaigns and GET /donation-methods (manual payment details; only verified ones are returned) */
  getAll: () =>
    cached<DonationBundle>("donation", async () => {
      const [campaigns, methods] = await Promise.all([
        fetchList<Campaign[]>("/donation-campaigns", CAMPAIGNS),
        fetchResource<DonationMethod[]>("/donation-methods", DONATION_METHODS),
      ]);
      return { campaigns, methods };
    }),

  /**
   * POST /donations/checkout. Starts a payment and returns the payment provider's page.
   * `idempotencyKey` makes a double click harmless: the same key returns the same payment page.
   * Nothing here confirms a payment: only the provider's confirmation to the server does.
   */
  async checkout(input: CheckoutInput, idempotencyKey: string): Promise<CheckoutResult> {
    if (USE_MOCK) throw new ApiError("Online payments are not connected", 503, "NOT_CONNECTED");
    const { data } = await api.post<ApiResponse<CheckoutResult>>("/donations/checkout", input, { headers: { "Idempotency-Key": idempotencyKey } });
    if (!isGatewayUrl(data.data.redirectUrl)) throw new ApiError("Unexpected payment page address", 502, "BAD_REDIRECT");
    return data.data;
  },

  /** GET /donations/status/:ref: how a payment ended (no personal data). */
  async getStatus(ref: string): Promise<DonationStatus> {
    if (USE_MOCK) throw new ApiError("Not found", 404);
    const { data } = await api.get<ApiResponse<DonationStatus>>(`/donations/status/${encodeURIComponent(ref)}`);
    return data.data;
  },

  /** GET /donations/history: anonymous entries from donors who agreed to be listed. */
  getHistory: () => fetchList<PublicDonation[]>("/donations/history", []),

  /** GET /donations/stats: totals from verified donations only. */
  getStats: () => fetchResource<DonationStats>("/donations/stats", { totalRaised: 0, donationCount: 0, currency: "BDT" }),
};
