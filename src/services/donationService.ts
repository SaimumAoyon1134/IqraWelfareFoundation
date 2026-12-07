import { fetchResource } from "./api";
import { cached } from "@/utils/cache";
import { CAMPAIGNS } from "@/data/mock/campaigns";
import { DONATION_METHODS } from "@/data/donation";
import type { Campaign, DonationMethod } from "@/types/content";

export interface DonationBundle { campaigns: Campaign[]; methods: DonationMethod[] }

/**
 * Read-only. Payments are NOT processed here: they go through verified channels or a
 * payment-gateway integration on the backend, added later.
 */
export const donationService = {
  /** GET /campaigns and GET /donation-methods (methods must come only from verified records) */
  getAll: () =>
    cached<DonationBundle>("donation", async () => {
      const [campaigns, methods] = await Promise.all([
        fetchResource<Campaign[]>("/campaigns", CAMPAIGNS),
        fetchResource<DonationMethod[]>("/donation-methods", DONATION_METHODS),
      ]);
      return { campaigns, methods };
    }),
};
