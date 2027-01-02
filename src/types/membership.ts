/** What the public may know about a member. The API sends nothing else. */
export interface PublicMember { name: string; membershipId: string; membershipType: "GENERAL"; memberSince: string }

export interface MembershipApplication {
  fullName: string;
  mobileNumber: string;
  email: string;
  nidNumber?: string;
  transactionId: string;
  paymentConfirmed: true;
  termsAccepted: true;
  publicListingConsent: boolean;
}

export type ApplicationStatus = "PENDING" | "APPROVED" | "REJECTED";
export type EmailStatus = "NOT_SENT" | "SENDING" | "SENT" | "FAILED";

export interface ApplicationRow {
  id: string;
  fullName: string;
  mobileNumber: string;
  email: string;
  transactionId: string;
  status: ApplicationStatus;
  membershipId: string | null;
  emailStatus: EmailStatus;
  applicationDate: string;
}
export interface ApplicationDetail extends ApplicationRow {
  hasNid: boolean;
  paymentAmount: number;
  publicListingConsent: boolean;
  termsAcceptedAt: string;
  approvalDate: string | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  receiptStatus: "NOT_GENERATED" | "GENERATED" | "FAILED";
  emailFailure: string | null;
  emailSentAt: string | null;
  related: ApplicationRow[];
  history: { action: string; by: string | null; at: string }[];
}
export interface MembershipSummary { total: number; pending: number; approved: number; rejected: number }
export type SignatoryRole = "CHAIRMAN" | "GENERAL_SECRETARY";
export interface Signature { role: SignatoryRole; name: string; title: string; updatedAt: string | null; image: string | null }
