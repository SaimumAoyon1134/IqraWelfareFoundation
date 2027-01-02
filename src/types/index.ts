export type Language = "en" | "bn";

/** Same shape as T, with every leaf as a string (used to type translations). */
export type DeepStrings<T> = { [K in keyof T]: T[K] extends string ? string : DeepStrings<T[K]> };

/** Content that exists in both languages (news, activities, members...). */
export type Localized<T = string> = Record<Language, T>;

export interface ApiResponse<T> {
  data: T;
  message?: string;
  meta?: { page: number; pageSize: number; total: number };
}

export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export type PageKey =
  | "home" | "about" | "body" | "activities" | "news" | "blog" | "notices"
  | "photos" | "videos" | "donate" | "contact" | "membership" | "members";
export type GroupKey = "groupAbout" | "groupUpdates" | "gallery";

export interface NavItem {
  key: PageKey;
  path: string;
  /** Match the path exactly (so /gallery is not active on /gallery/videos) */
  end?: boolean;
}
export interface NavGroup {
  key: GroupKey;
  children: NavItem[];
}
export type NavEntry = NavItem | NavGroup;
