import type { Localized } from "./index";

export type ActivityIcon =
  | "education" | "medical" | "food" | "poverty"
  | "disaster" | "community" | "winter" | "awareness";

export interface Activity {
  id: string;
  slug: string;
  icon: ActivityIcon;
  title: Localized;
  summary: Localized;
  description: Localized;
  objectives: Localized<string[]>;
  /** Written as aims ("expected impact"), not as results already achieved */
  impact: Localized<string[]>;
  /** null when no image was uploaded: LazyImage shows a neutral placeholder */
  image: string | null;
  featuredOnHome?: boolean;
}

export interface Campaign {
  id: string;
  slug: string;
  title: Localized;
  description: Localized;
  image: string | null;
  /** Amounts in BDT. Use verified figures only. */
  raised: number;
  goal: number;
  isSample?: boolean;
}

export type NewsCategory = "news" | "announcement" | "event";

export interface NewsItem {
  id: string;
  slug: string;
  category: NewsCategory;
  title: Localized;
  excerpt: Localized;
  body: Localized<string[]>;
  image: string | null;
  /** Publication date, ISO */
  date: string;
  /** Events only */
  eventDate?: string;
  location?: Localized;
  isSample?: boolean;
}

export type ImpactKey = "peopleHelped" | "projects" | "volunteers" | "campaigns";

export interface HistoryMilestone {
  id: string;
  /** Null until the real year is confirmed */
  year: string | null;
  title: Localized;
  text: Localized;
}

export type MemberRole =
  | "chairman" | "president" | "vicePresident" | "generalSecretary"
  | "jointSecretary" | "treasurer" | "executiveMember" | "generalMember" | "honourableMember" | "regularMember";

export interface Member {
  id: string;
  role: MemberRole;
  /** Null until the foundation provides the official name */
  name: Localized | null;
  bio: Localized | null;
  /** Path to a profile photo, or null for the neutral avatar */
  photo: string | null;
  socials?: { facebook?: string; linkedin?: string; email?: string };
}

export type NoticeType = "official" | "event" | "recruitment" | "volunteer" | "campaign" | "important";

export interface Notice {
  id: string;
  type: NoticeType;
  title: Localized;
  summary: Localized;
  /** Publication date, ISO */
  date: string;
  deadline?: string;
  pinned?: boolean;
  /** Only rendered when present: a file in /public/documents */
  attachment?: { url: string };
  isSample?: boolean;
}

export type PhotoCategory = "relief" | "education" | "community" | "events";

export interface GalleryPhoto {
  id: string;
  src: string;
  /** Optional responsive set for real photos, e.g. "/images/a-600.webp 600w, /images/a-1200.webp 1200w" */
  srcSet?: string;
  alt: Localized;
  category: PhotoCategory;
  /** Intrinsic size, used to reserve space before the image loads */
  width: number;
  height: number;
  isSample?: boolean;
}

export type VideoCategory = "documentary" | "activity" | "event";

export interface GalleryVideo {
  id: string;
  /** The 11-character YouTube id, or null for a video hosted on our own storage (then `src` is set) */
  youtubeId: string | null;
  /** Direct file URL for videos hosted on Cloudinary */
  src?: string | null;
  thumbnail?: string | null;
  title: Localized;
  description?: Localized;
  category: VideoCategory;
}

export type DonationMethodId = "bkash" | "nagad" | "bank";

export interface DonationMethod {
  id: DonationMethodId;
  /** Details are shown ONLY when this is true AND `details` is not empty. */
  verified: boolean;
  details: { label: Localized; value: string }[];
}
