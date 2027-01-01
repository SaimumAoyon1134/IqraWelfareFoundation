import { checkText, imageRef, parseTags, SLUG, TAG, type FormErrors } from "@/components/admin/content/forms";
import { fromDhakaLocal } from "@/components/admin/content/schema";
import type { Language } from "@/types";
import type { UploadedImage } from "@/types/admin";
import type { AdminBlog } from "@/types/blog";

/* Pure form logic for articles. The server applies the same rules and has the last word. */

export const LANGUAGES: Language[] = ["en", "bn"];
export const LANGUAGE_NAME: Record<Language, string> = { en: "English", bn: "বাংলা" };
export const BLOG_LIMITS = { title: 200, excerpt: 400, content: 150_000, alt: 200, author: 100, seoTitle: 120, seoDescription: 320 } as const;

type Suffix<K extends string> = `${K}En` | `${K}Bn`;
type TextKey = "title" | "excerpt" | "content" | "slugs" | "imageAlt" | "author" | "tags" | "seoTitle" | "seoDescription";
export type BlogForm = Record<Suffix<TextKey>, string> & { category: string; image: UploadedImage | null };

/** "title" + "bn" = "titleBn": the form is flat so server messages ("title.bn") land on the right input. */
export const keyOf = <K extends TextKey>(name: K, lang: Language) => `${name}${lang === "en" ? "En" : "Bn"}` as Suffix<K>;
const TEXT_KEYS: TextKey[] = ["title", "excerpt", "content", "slugs", "imageAlt", "author", "tags", "seoTitle", "seoDescription"];
export const BLOG_FIELDS = [...TEXT_KEYS.flatMap((k) => LANGUAGES.map((l) => keyOf(k, l))), "category", "image"];
export const BLOG_ALIASES = { featuredImage: "image" };

const pairs = (get: (name: TextKey, lang: Language) => string) =>
  Object.fromEntries(TEXT_KEYS.flatMap((k) => LANGUAGES.map((l) => [keyOf(k, l), get(k, l)]))) as Record<Suffix<TextKey>, string>;

export const emptyBlogForm = (author = ""): BlogForm => ({ ...pairs(() => ""), authorEn: author, category: "", image: null });

export const blogFromRecord = (r: AdminBlog): BlogForm => ({
  ...pairs((k, l) => (k === "tags" ? r.tags[l].join(", ") : (r[k]?.[l] ?? ""))),
  category: r.category ?? "",
  image: r.featuredImage ? { ...r.featuredImage } : null,
});

/** Words in the text; an article that is only empty paragraphs has none. */
const plain = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

/** What is missing before this language version can be shown to visitors. Empty: it is complete. */
export function missingIn(f: BlogForm, lang: Language): FormErrors {
  const e: FormErrors = {};
  if (f[keyOf("title", lang)].trim().length < 3) e[keyOf("title", lang)] = "Write a title (at least 3 characters).";
  if (f[keyOf("excerpt", lang)].trim().length < 10) e[keyOf("excerpt", lang)] = "Write a short description (at least 10 characters).";
  if (plain(f[keyOf("content", lang)]).length < 10) e[keyOf("content", lang)] = "Write the article.";
  return e;
}
export const isComplete = (f: BlogForm, lang: Language) => Object.keys(missingIn(f, lang)).length === 0;
/** Something has been written in this language (the author's name alone does not count). */
export const isStarted = (f: BlogForm, lang: Language) => Boolean(f[keyOf("title", lang)].trim() || f[keyOf("excerpt", lang)].trim() || plain(f[keyOf("content", lang)]));

/** Drafts may be incomplete: saving needs only a title, and limits that the server would refuse anyway. */
export function validateBlog(f: BlogForm): FormErrors {
  const e: FormErrors = {};
  if (!f.titleEn.trim() && !f.titleBn.trim()) e.titleEn = "Write a title in English or Bangla before saving.";
  for (const l of LANGUAGES) {
    const name = l === "en" ? "English" : "Bangla";
    checkText(e, keyOf("title", l), f[keyOf("title", l)], `The ${name} title`, 0, BLOG_LIMITS.title, false);
    checkText(e, keyOf("excerpt", l), f[keyOf("excerpt", l)], `The ${name} description`, 0, BLOG_LIMITS.excerpt, false);
    checkText(e, keyOf("imageAlt", l), f[keyOf("imageAlt", l)], `The ${name} picture description`, 0, BLOG_LIMITS.alt, false);
    checkText(e, keyOf("author", l), f[keyOf("author", l)], `The ${name} author name`, 0, BLOG_LIMITS.author, false);
    checkText(e, keyOf("seoTitle", l), f[keyOf("seoTitle", l)], `The ${name} SEO title`, 0, BLOG_LIMITS.seoTitle, false);
    checkText(e, keyOf("seoDescription", l), f[keyOf("seoDescription", l)], `The ${name} SEO description`, 0, BLOG_LIMITS.seoDescription, false);
    if (f[keyOf("content", l)].length > BLOG_LIMITS.content) e[keyOf("content", l)] = `The ${name} article is too long. Shorten it or split it into two articles.`;
    const slug = f[keyOf("slugs", l)].trim();
    if (slug && (slug.length < 3 || slug.length > 120 || !SLUG.test(slug.toLowerCase()))) e[keyOf("slugs", l)] = "Use lowercase English letters, numbers and single hyphens (3 to 120 characters).";
    const tags = parseTags(f[keyOf("tags", l)]);
    if (tags.length > 10) e[keyOf("tags", l)] = "Use at most 10 tags.";
    else if (tags.some((t) => t.length > 30 || !TAG.test(t))) e[keyOf("tags", l)] = "Each tag must be 1 to 30 letters or numbers (spaces and hyphens inside are fine).";
  }
  if (f.slugsEn.trim() && f.slugsEn.trim().toLowerCase() === f.slugsBn.trim().toLowerCase()) e.slugsBn ??= "Use a different address from the English version.";
  return e;
}

/** Publishing needs a category and at least one complete language. Points at the version that is closest to ready. */
export function publishProblems(f: BlogForm): FormErrors {
  const e: FormErrors = {};
  const [en, bn] = [missingIn(f, "en"), missingIn(f, "bn")];
  if (Object.keys(en).length > 0 && Object.keys(bn).length > 0) Object.assign(e, Object.keys(bn).length < Object.keys(en).length ? bn : en);
  if (!f.category) e.category = "Choose a category.";
  if (!f.authorEn.trim() && !f.authorBn.trim()) e.authorEn = "Enter the author's name.";
  return e;
}

/** Everything on the form is sent, so an emptied field is really emptied. The form is only ever shown after the article has loaded. */
export function blogToPayload(f: BlogForm): Record<string, unknown> {
  const both = (k: TextKey) => ({ en: f[keyOf(k, "en")].trim(), bn: f[keyOf(k, "bn")].trim() });
  return {
    title: both("title"), excerpt: both("excerpt"), content: both("content"), imageAlt: both("imageAlt"), author: both("author"),
    seoTitle: both("seoTitle"), seoDescription: both("seoDescription"),
    slugs: { en: f.slugsEn.trim().toLowerCase(), bn: f.slugsBn.trim().toLowerCase() },
    tags: { en: parseTags(f.tagsEn), bn: parseTags(f.tagsBn) },
    category: f.category || null,
    featuredImage: imageRef(f.image),
  };
}

/** "2027-03-01T09:00" typed as Bangladesh time. Null when empty or not a date. */
export const publishMoment = (local: string): Date | null => {
  const t = local ? new Date(fromDhakaLocal(local)) : null;
  return t && !Number.isNaN(t.getTime()) ? t : null;
};

const WORDS_PER_MINUTE = { en: 200, bn: 180 } as const;
export const estimateMinutes = (html: string, lang: Language) => Math.max(1, Math.ceil(plain(html).split(" ").length / WORDS_PER_MINUTE[lang]));
