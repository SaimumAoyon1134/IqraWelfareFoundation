import type { DonationMethod } from "@/types/content";

/** One-time preset amounts in BDT. */
export const DONATION_PRESETS = [500, 1000, 2500, 5000] as const;
export const MIN_DONATION = 10;
export const MAX_DONATION = 10_000_000;

/**
 * VERIFIED PAYMENT DETAILS ONLY.
 * Nothing is shown to visitors until `verified: true` and `details` is filled in, so a wrong
 * number can never go live by accident. Example once the foundation confirms its bKash number:
 *
 *   { id: "bkash", verified: true, details: [
 *       { label: { en: "bKash number (Personal/Merchant)", bn: "বিকাশ নম্বর" }, value: "01XXXXXXXXX" } ] }
 */
export const DONATION_METHODS: DonationMethod[] = [
  { id: "bkash", verified: false, details: [] },
  { id: "nagad", verified: false, details: [] },
  { id: "bank", verified: false, details: [] },
];
