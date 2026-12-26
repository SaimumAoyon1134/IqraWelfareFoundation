import type { PublishStatus } from "../../../types/api";
import type { AdminNews, AdminNotice, FileRef, ImageRef, NewsCategory, NoticeCategory, UploadedFile, UploadedImage } from "../../../types/admin";
import { dhakaDay } from "../../../utils/time";

/* Pure form logic (no React): limits mirror the server's rules so people get friendly messages early, but the server
 * stays the authority and its messages are shown too. */

export type FormErrors = Record<string, string>;

export const HTML_TAG = /<\/?[a-z][^>]*>/i;
export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** \p{M}: the combining vowel signs and conjunct marks Bangla words are built from. */
export const TAG = /^[\p{L}\p{N}][\p{L}\p{M}\p{N} -]*$/u;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_PDF_BYTES = 10 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

// ------------------------------------------------------------------ small helpers
export const parseTags = (text: string): string[] => [...new Set(text.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean))];
/** The website splits articles into paragraphs at empty lines: the preview does the same. */
export const paragraphsOf = (text: string): string[] => text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
/** A date typed as 2026-12-31 means the END of that day in Bangladesh, so a notice stays up all day. */
export const endOfDayDhaka = (date: string): string => `${date}T23:59:59+06:00`;
export const dateInputValue = (iso?: string | null): string => (iso ? dhakaDay(new Date(iso)) : "");

export function formatBytes(bytes?: number): string {
  if (bytes === undefined) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

const loc = (en: string, bn: string): { en: string; bn?: string } => (bn.trim() ? { en: en.trim(), bn: bn.trim() } : { en: en.trim() });
export const imageRef = (i: UploadedImage | null): ImageRef | null =>
  i ? { url: i.url, publicId: i.publicId, ...(i.width ? { width: i.width } : {}), ...(i.height ? { height: i.height } : {}) } : null;
const fileRef = (f: UploadedFile | null): FileRef | null => (f ? { url: f.url, publicId: f.publicId, ...(f.bytes ? { bytes: f.bytes } : {}) } : null);

export function checkText(e: FormErrors, key: string, value: string, label: string, min: number, max: number, required: boolean): void {
  const v = value.trim();
  if (!v) { if (required) e[key] = `${label} is required.`; return; }
  if (v.length < min) e[key] = `${label} must be at least ${min} characters.`;
  else if (v.length > max) e[key] = `${label} must be at most ${max} characters (now ${v.length}).`;
  else if (HTML_TAG.test(v)) e[key] = `${label} must be plain text: please remove any HTML tags.`;
}

const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));

/** Checked before an upload starts, so a wrong file gets a clear message immediately. */
export function checkImageFile(file: { type: string; size: number }): string | null {
  if (!IMAGE_TYPES.includes(file.type)) return "Please choose a JPEG, PNG or WebP picture.";
  if (file.size > MAX_IMAGE_BYTES) return "That picture is larger than 5 MB. Please choose a smaller one.";
  return null;
}
export function checkPdfFile(file: { type: string; size: number }): string | null {
  if (file.type !== "application/pdf") return "Please choose a PDF file.";
  if (file.size > MAX_PDF_BYTES) return "That PDF is larger than 10 MB. Please choose a smaller one.";
  return null;
}

/**
 * Turns the server's field errors ("title.en", "featuredImage"...) into messages next to the right input.
 * Anything that matches no input is returned in `general` so it is never lost.
 */
export function mapServerErrors(errors: { field?: string; message: string }[], known: string[], aliases: Record<string, string> = {}): { fields: FormErrors; general: string[] } {
  const fields: FormErrors = {};
  const general: string[] = [];
  for (const { field, message } of errors) {
    const parts = (field ?? "").split(".");
    const head = parts[0] ?? "";
    // an input named exactly like the server's path (e.g. "socialLinks.facebook") wins over the shortened forms
    const key = field && known.includes(field) ? field : parts[1] === "en" || parts[1] === "bn" ? `${head}${parts[1] === "en" ? "En" : "Bn"}` : (aliases[head] ?? head);
    if (known.includes(key)) fields[key] ??= message;
    else general.push(field ? `${field}: ${message}` : message);
  }
  return { fields, general };
}

/** A small version of a Cloudinary picture for lists (the full-size file can be several MB). Other addresses are returned unchanged. */
export const thumbUrl = (url: string | undefined | null, size = 160): string | null =>
  url ? url.replace("/image/upload/", `/image/upload/c_fill,w_${size},h_${size}/`) : null;

// ------------------------------------------------------------------ what each status allows
export type StatusAction = "publish" | "unpublish" | "archive" | "reject" | "delete";
/** Mirrors the server's workflow. Published items must be unpublished or archived before they can be deleted. */
export function allowedActions(status: PublishStatus): StatusAction[] {
  switch (status) {
    case "DRAFT": return ["publish", "archive", "delete"];
    case "PENDING_REVIEW": return ["publish", "reject", "archive", "delete"];
    case "PUBLISHED": return ["unpublish", "archive"];
    case "ARCHIVED": return ["publish", "delete"];
  }
}

// ------------------------------------------------------------------ NEWS
export interface NewsForm {
  titleEn: string; titleBn: string; excerptEn: string; excerptBn: string; contentEn: string; contentBn: string;
  category: NewsCategory; author: string; tags: string; slug: string; image: UploadedImage | null;
}
export const NEWS_FIELDS = ["titleEn", "titleBn", "excerptEn", "excerptBn", "contentEn", "contentBn", "category", "author", "tags", "slug", "image"];
export const NEWS_ALIASES = { featuredImage: "image" };

export const emptyNewsForm = (author = ""): NewsForm => ({ titleEn: "", titleBn: "", excerptEn: "", excerptBn: "", contentEn: "", contentBn: "", category: "NEWS", author, tags: "", slug: "", image: null });

export const newsFromRecord = (r: AdminNews): NewsForm => ({
  titleEn: r.title.en, titleBn: r.title.bn ?? "", excerptEn: r.excerpt.en, excerptBn: r.excerpt.bn ?? "", contentEn: r.content.en, contentBn: r.content.bn ?? "",
  category: r.category, author: r.author, tags: r.tags.join(", "), slug: r.slug, image: r.featuredImage ? { ...r.featuredImage } : null,
});

export function validateNews(f: NewsForm, mode: "create" | "update"): FormErrors {
  const e: FormErrors = {};
  checkText(e, "titleEn", f.titleEn, "The English title", 3, 200, true);
  checkText(e, "titleBn", f.titleBn, "The Bangla title", 0, 200, false);
  checkText(e, "excerptEn", f.excerptEn, "The English summary", 10, 300, true);
  checkText(e, "excerptBn", f.excerptBn, "The Bangla summary", 0, 300, false);
  checkText(e, "contentEn", f.contentEn, "The English article", 10, 20000, true);
  checkText(e, "contentBn", f.contentBn, "The Bangla article", 0, 20000, false);
  checkText(e, "author", f.author, "The author", 2, 100, false);
  const tags = parseTags(f.tags);
  if (tags.length > 10) e.tags = "Use at most 10 tags.";
  else if (tags.some((t) => t.length > 30 || !TAG.test(t))) e.tags = "Each tag must be 1 to 30 letters or numbers (spaces and hyphens inside are fine).";
  const slug = f.slug.trim();
  if (mode === "create" && slug && (slug.length < 3 || slug.length > 120 || !SLUG.test(slug.toLowerCase()))) e.slug = "Use lowercase letters, numbers and single hyphens (3 to 120 characters).";
  return e;
}

/** Create sends only what was filled in. Update also sends nulls and empty lists, so cleared values are really cleared. */
export function newsToPayload(f: NewsForm, mode: "create" | "update"): Record<string, unknown> {
  const base = { title: loc(f.titleEn, f.titleBn), excerpt: loc(f.excerptEn, f.excerptBn), content: loc(f.contentEn, f.contentBn), category: f.category };
  const tags = parseTags(f.tags);
  const author = f.author.trim();
  const image = imageRef(f.image);
  if (mode === "create") {
    const slug = f.slug.trim().toLowerCase();
    return { ...base, ...(image ? { featuredImage: image } : {}), ...(author ? { author } : {}), ...(tags.length > 0 ? { tags } : {}), ...(slug ? { slug } : {}) };
  }
  // The author and the web address cannot be blanked or changed here: leaving them out keeps the current values.
  return { ...base, featuredImage: image, tags, ...(author ? { author } : {}) };
}

// ------------------------------------------------------------------ NOTICES
export interface NoticeForm {
  titleEn: string; titleBn: string; descriptionEn: string; descriptionBn: string;
  category: NoticeCategory | ""; pinned: boolean; deadline: string; expiryDate: string; attachment: UploadedFile | null;
}
export const NOTICE_FIELDS = ["titleEn", "titleBn", "descriptionEn", "descriptionBn", "category", "pinned", "deadline", "expiryDate", "attachment"];

export const emptyNoticeForm = (): NoticeForm => ({ titleEn: "", titleBn: "", descriptionEn: "", descriptionBn: "", category: "", pinned: false, deadline: "", expiryDate: "", attachment: null });

export const noticeFromRecord = (r: AdminNotice): NoticeForm => ({
  titleEn: r.title.en, titleBn: r.title.bn ?? "", descriptionEn: r.description.en, descriptionBn: r.description.bn ?? "",
  category: r.category, pinned: r.pinned, deadline: dateInputValue(r.deadline), expiryDate: dateInputValue(r.expiryDate), attachment: r.attachment ? { ...r.attachment } : null,
});

export function validateNotice(f: NoticeForm): FormErrors {
  const e: FormErrors = {};
  checkText(e, "titleEn", f.titleEn, "The English title", 3, 200, true);
  checkText(e, "titleBn", f.titleBn, "The Bangla title", 0, 200, false);
  checkText(e, "descriptionEn", f.descriptionEn, "The English details", 10, 5000, true);
  checkText(e, "descriptionBn", f.descriptionBn, "The Bangla details", 0, 5000, false);
  if (!f.category) e.category = "Please choose a category.";
  if (f.deadline && !isDate(f.deadline)) e.deadline = "Enter a valid date.";
  if (f.expiryDate && !isDate(f.expiryDate)) e.expiryDate = "Enter a valid date.";
  return e;
}

/** Hints that do not block saving but usually mean a mistake. */
export function noticeWarnings(f: NoticeForm, today: string = dhakaDay(new Date())): string[] {
  const w: string[] = [];
  if (f.expiryDate && isDate(f.expiryDate) && f.expiryDate < today) w.push("The visible-until date has already passed, so this notice will not appear on the website.");
  if (f.deadline && f.expiryDate && isDate(f.deadline) && isDate(f.expiryDate) && f.expiryDate < f.deadline) w.push("The notice will disappear before its deadline.");
  return w;
}

export function noticeToPayload(f: NoticeForm, mode: "create" | "update"): Record<string, unknown> {
  const base = { title: loc(f.titleEn, f.titleBn), description: loc(f.descriptionEn, f.descriptionBn), category: f.category, pinned: f.pinned };
  const attachment = fileRef(f.attachment);
  const deadline = f.deadline ? endOfDayDhaka(f.deadline) : null;
  const expiryDate = f.expiryDate ? endOfDayDhaka(f.expiryDate) : null;
  if (mode === "create") {
    return { ...base, ...(attachment ? { attachment } : {}), ...(deadline ? { deadline } : {}), ...(expiryDate ? { expiryDate } : {}) };
  }
  return { ...base, attachment, deadline, expiryDate };
}
