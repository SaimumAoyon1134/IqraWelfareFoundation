import type { Localized } from "./index";

// ---------------------------------------------------------------- donations
export interface CheckoutInput {
  /** Whole taka, 10 to 10,000,000 */
  amount: number;
  campaignId?: string;
  donorName: string;
  donorEmail: string;
  donorPhone: string;
  /** Agree to appear anonymously (amount and date only) in the public supporters list */
  showInPublicHistory?: boolean;
}
export interface CheckoutResult { transactionId: string; redirectUrl: string }

export type DonationState = "PENDING" | "VERIFIED" | "FAILED" | "REFUNDED";
export interface DonationStatus {
  transactionId: string;
  status: DonationState;
  amount: number;
  currency: string;
  campaign: { id: string; title: Localized } | null;
  date: string;
}
export interface PublicDonation { id: string; donor: "Anonymous"; amount: number; currency: string; date: string; campaign: { id: string; title: Localized | null } | null }
export interface DonationStats { totalRaised: number; donationCount: number; currency: string }

// ---------------------------------------------------------------- projects (public)
export interface PublicProject {
  id: string;
  slug: string;
  title: Localized;
  description: Localized;
  image: string | null;
  category: string;
  location: Localized | null;
  startDate: string | null;
  expectedEndDate: string | null;
  status: "PLANNING" | "ONGOING" | "COMPLETED" | "SUSPENDED" | "CANCELLED";
  targetAmount: number;
  collectedAmount: number;
  fundingPercent: number;
  beneficiaries: number | null;
  objectives: Localized<string[]>;
  progress: number;
}

// ---------------------------------------------------------------- administrators
export type Permission = string;
export interface AdminProfile {
  id: string;
  email: string;
  name: string;
  role: "SUPER_ADMIN" | "ADMIN" | "EDITOR" | "FINANCE_ADMIN" | "VIEWER";
  isActive: boolean;
  lastLoginAt: string | null;
  permissions: Permission[];
}

export interface StatusCounts { published: number; pendingReview: number; draft: number; archived: number; total: number }
export type ContentCounts = StatusCounts & { upcoming?: number; ongoing?: number; scheduled?: number };
export interface AuditEntry {
  id: string;
  action: string;
  actorEmail: string | null;
  targetType: string | null;
  targetId?: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}
export interface AdministratorsSummary { total: number; active: number; inactive: number; byRole: { role: string; count: number }[] }

/** Sections appear only when the signed-in role may read them (see the backend's docs/DASHBOARD.md). */
export interface DashboardOverview {
  generatedAt: string;
  sections: string[];
  content: Partial<Record<"news" | "blogs" | "events" | "activities" | "projects" | "gallery" | "videos" | "notices", ContentCounts>>;
  /** Only for roles that manage administrators */
  administrators?: AdministratorsSummary;
  donations?: { verifiedAmount: number; verifiedCount: number; last30Days: { amount: number; count: number }; pendingCount: number; currency: string };
  recentActivity?: AuditEntry[];
}

// ---------------------------------------------------------------- dashboard lists
export interface PendingApproval {
  resource: string;
  id: string;
  title: Localized;
  submittedBy: string | null;
  updatedAt: string;
  /** Whether THIS role may publish it (the server enforces it again on the action) */
  canApprove: boolean;
}
export interface PendingApprovals { total: number; counts: Record<string, number>; items: PendingApproval[] }

export type PublishStatus = "DRAFT" | "PENDING_REVIEW" | "PUBLISHED" | "ARCHIVED";
interface RecentBase { id: string; title: Localized; status: PublishStatus; createdBy: string; createdAt: string; updatedAt: string; publishedAt: string | null }
export interface RecentNewsItem extends RecentBase { category: string; author: string | null }
export interface RecentNoticeItem extends RecentBase { category: string; pinned: boolean; deadline: string | null; expiryDate: string | null }

export interface DonationsSummary {
  currency: string;
  verified: { amount: number; count: number; average: number };
  last30Days: { amount: number; count: number };
  previous30Days: { amount: number; count: number };
  trendPercent: number | null;
  pending: { count: number; amount: number; olderThan24h: number };
  failedLast30Days: number;
  timeline: { date: string; amount: number; count: number }[];
  reconciliation: { ok: boolean; driftCount: number };
}
