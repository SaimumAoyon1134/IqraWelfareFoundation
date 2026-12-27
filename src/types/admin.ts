import type { PublishStatus } from "./api";

/** The allowed publication steps (server rules: see the backend's content workflow). */
export type ContentAction = "submit" | "reject" | "publish" | "unpublish" | "archive";

export interface Pagination { page: number; limit: number; total: number; totalPages: number }
export interface Paged<T> { items: T[]; pagination: Pagination }

/** Text in English (always) and Bangla (optional: the site shows English when it is missing). */
export interface Bilingual { en: string; bn?: string }

export interface ImageRef { url: string; publicId: string; width?: number; height?: number }
export interface FileRef { url: string; publicId: string; bytes?: number }

/** A file the administrator just uploaded in the form. `uploadId` exists only until the item is saved. */
export type UploadedImage = ImageRef & { uploadId?: string };
export type UploadedFile = FileRef & { uploadId?: string };

export interface AdminBase {
  id: string;
  status: PublishStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export const NEWS_CATEGORIES = ["NEWS", "ANNOUNCEMENT"] as const;
export type NewsCategory = (typeof NEWS_CATEGORIES)[number];
export interface AdminNews extends AdminBase {
  slug: string;
  title: Bilingual;
  excerpt: Bilingual;
  content: Bilingual;
  featuredImage?: ImageRef;
  category: NewsCategory;
  author: string;
  tags: string[];
}

export const NOTICE_CATEGORIES = ["OFFICIAL", "EVENT", "RECRUITMENT", "VOLUNTEER", "CAMPAIGN", "IMPORTANT"] as const;
export type NoticeCategory = (typeof NOTICE_CATEGORIES)[number];
export interface AdminNotice extends AdminBase {
  title: Bilingual;
  description: Bilingual;
  category: NoticeCategory;
  attachment?: FileRef;
  /** ISO date-times */
  expiryDate?: string;
  deadline?: string;
  pinned: boolean;
}

// ---------------------------------------------------------------- the other content types (values must match the server's lists)
export const ACTIVITY_CATEGORIES = ["EDUCATION_ASSISTANCE", "MEDICAL_ASSISTANCE", "FOOD_DISTRIBUTION", "POVERTY_ALLEVIATION", "DISASTER_RELIEF", "COMMUNITY_DEVELOPMENT", "WINTER_CLOTHING", "SOCIAL_AWARENESS"] as const;
export const EVENT_CATEGORIES = ["COMMUNITY", "EDUCATION", "HEALTH", "FUNDRAISING", "AWARENESS", "OTHER"] as const;
export const PROJECT_CATEGORIES = ["EDUCATION", "HEALTH", "FOOD", "LIVELIHOOD", "DISASTER_RELIEF", "COMMUNITY", "AWARENESS", "OTHER"] as const;
export const PROJECT_STATUSES = ["PLANNING", "ONGOING", "COMPLETED", "SUSPENDED", "CANCELLED"] as const;
export const DESIGNATIONS = ["CHAIRMAN", "PRESIDENT", "VICE_PRESIDENT", "GENERAL_SECRETARY", "JOINT_SECRETARY", "TREASURER", "EXECUTIVE_MEMBER", "GENERAL_MEMBER", "HONOURABLE_MEMBER", "REGULAR_MEMBER"] as const;
export const GALLERY_CATEGORIES = ["RELIEF", "EDUCATION", "COMMUNITY", "EVENTS"] as const;
export const VIDEO_CATEGORIES = ["DOCUMENTARY", "ACTIVITY", "EVENT"] as const;

/** The admin view of any content type. Which fields exist depends on the type; the field definitions know. */
export interface AdminRecord extends AdminBase {
  /** Projects keep their publication state here (their `status` is the project stage) */
  publishStatus?: PublishStatus;
  [field: string]: unknown;
}

