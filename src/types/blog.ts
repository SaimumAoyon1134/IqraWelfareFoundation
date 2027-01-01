import type { AdminBase, ImageRef } from "./admin";
import type { Language, Localized } from "./index";

/** A value per language where either language may be missing (an article can exist in one language only). */
export type PerLanguage<T = string> = Partial<Record<Language, T>>;

// ---------------------------------------------------------------- public
export interface BlogCategory { id: string; slug: string; name: Localized; articles: number }

export interface BlogImage { url: string; srcSet: string | null; width: number | null; height: number | null; alt: string }

/** One article as a card, in one language. */
export interface BlogCard {
  id: string;
  /** The language this text is in */
  language: Language;
  /** false: there is no version in the language that was asked for, so this is the other one */
  translated: boolean;
  slug: string;
  /** Addresses of the versions that exist */
  slugs: PerLanguage;
  title: string;
  excerpt: string;
  image: BlogImage | null;
  category: { slug: string; name: string } | null;
  author: string | null;
  tags: string[];
  date: string;
  readingTime: number;
}

export interface BlogLink { slug: string; title: string }
export interface BlogArticle extends BlogCard {
  slugLanguage: Language;
  /** HTML cleaned by the server. Only ever displayed through <RichText>, which filters it again. */
  content: string;
  updated: string | null;
  seo: { title: string; description: string };
  related: BlogCard[];
  previous: BlogLink | null;
  next: BlogLink | null;
}

export type BlogSort = "newest" | "oldest";

// ---------------------------------------------------------------- administrators
export interface AdminBlog extends AdminBase {
  title: PerLanguage;
  excerpt: PerLanguage;
  /** Absent in lists: the texts are long */
  content?: PerLanguage;
  slugs: PerLanguage;
  featuredImage?: ImageRef | null;
  imageAlt: PerLanguage;
  category: string | null;
  author: PerLanguage;
  tags: Localized<string[]>;
  seoTitle: PerLanguage;
  seoDescription: PerLanguage;
  isFeatured: boolean;
  /** Languages that are complete, and so visible once published */
  languages: Language[];
  readingTime: PerLanguage<number>;
  /** Published with a date that has not come yet */
  scheduled: boolean;
}

export interface BlogStats { total: number; published: number; scheduled: number; draft: number; pendingReview: number; archived: number; featured: number }
