import { useMemo } from "react";
import { createResourceContext } from "./createResourceContext";
import { donationService } from "@/services/donationService";
import type { Campaign, DonationMethod } from "@/types/content";

const { Provider, useResource } = createResourceContext("Donation", donationService.getAll);
export const DonationProvider = Provider;

const NO_CAMPAIGNS: Campaign[] = [];
const NO_METHODS: DonationMethod[] = [];

export function useDonation() {
  const { data, loading, error, reload } = useResource();
  const campaigns = data?.campaigns ?? NO_CAMPAIGNS;
  const methods = data?.methods ?? NO_METHODS;
  return useMemo(() => ({ campaigns, methods, loading, error, reload }), [campaigns, methods, loading, error, reload]);
}
