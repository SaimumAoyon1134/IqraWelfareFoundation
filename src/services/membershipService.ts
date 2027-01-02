import { api, ApiError, USE_MOCK } from "./api";
import type { Paged, Pagination } from "@/types/admin";
import type { ApplicationDetail, ApplicationRow, ApplicationStatus, MembershipApplication, MembershipSummary, PublicMember, Signature, SignatoryRole } from "@/types/membership";

interface Envelope<T> { data: T; pagination?: Pagination }
const EMPTY: Pagination = { page: 1, limit: 1, total: 0, totalPages: 0 };
const auth = { requiresAuth: true } as const;
/** Deciding also builds the PDF and waits for the mail server's answer. */
const slow = { requiresAuth: true, timeout: 60_000 } as const;

function save(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Members always come from the API. There is no sample fallback: nobody may appear here who did not join and agree. */
export const membershipService = {
  async apply(body: MembershipApplication): Promise<void> {
    if (USE_MOCK) throw new ApiError("The website is not connected to the server", undefined, "NETWORK");
    await api.post("/membership/apply", body);
  },
  async members(params: { page?: number; limit?: number; search?: string | undefined }): Promise<Paged<PublicMember>> {
    if (USE_MOCK) return { items: [], pagination: EMPTY };
    const { data } = await api.get<Envelope<PublicMember[]>>("/membership/members", { params });
    return { items: data.data, pagination: data.pagination ?? EMPTY };
  },
  async downloadDirectory(): Promise<void> {
    const { data } = await api.get<Blob>("/membership/members/directory/pdf", { responseType: "blob", timeout: 60_000 });
    save(data, "Iqra-Members-Directory.pdf");
  },
};

export interface ApplicationQuery { page: number; limit: number; status?: ApplicationStatus | undefined; search?: string | undefined; sort?: "newest" | "oldest" }
const one = async (request: Promise<{ data: Envelope<ApplicationDetail> }>): Promise<ApplicationDetail> => (await request).data.data;

export const membershipAdminService = {
  summary: async (): Promise<MembershipSummary> => (await api.get<Envelope<MembershipSummary>>("/memberships/summary", auth)).data.data,
  async list(params: ApplicationQuery): Promise<Paged<ApplicationRow>> {
    const { data } = await api.get<Envelope<ApplicationRow[]>>("/memberships", { params, ...auth });
    return { items: data.data, pagination: data.pagination ?? EMPTY };
  },
  get: (id: string) => one(api.get(`/memberships/${id}`, auth)),
  nid: async (id: string): Promise<string> => (await api.get<Envelope<{ nidNumber: string }>>(`/memberships/${id}/nid`, auth)).data.data.nidNumber,
  approve: (id: string) => one(api.patch(`/memberships/${id}/approve`, { paymentVerified: true }, slow)),
  reject: (id: string, reason: string) => one(api.patch(`/memberships/${id}/reject`, { reason }, slow)),
  setListing: (id: string, publicListingConsent: boolean) => one(api.patch(`/memberships/${id}/listing`, { publicListingConsent }, auth)),
  resendEmail: (id: string, again: boolean) => one(api.post(`/memberships/${id}/resend-email`, { again }, slow)),
  async downloadReceipt(id: string, membershipId: string): Promise<void> {
    const { data } = await api.get<Blob>(`/memberships/${id}/receipt`, { responseType: "blob", ...slow });
    save(data, `Iqra-Membership-${membershipId}.pdf`);
  },
  signatures: async (): Promise<Signature[]> => (await api.get<Envelope<Signature[]>>("/memberships/signatures", auth)).data.data,
  async uploadSignature(role: SignatoryRole, file: File): Promise<Signature[]> {
    const body = new FormData();
    body.append("file", file);
    return (await api.post<Envelope<Signature[]>>(`/memberships/signatures/${role}`, body, { ...slow, headers: { "Content-Type": "multipart/form-data" } })).data.data;
  },
  removeSignature: async (role: SignatoryRole): Promise<Signature[]> => (await api.delete<Envelope<Signature[]>>(`/memberships/signatures/${role}`, auth)).data.data,
};
