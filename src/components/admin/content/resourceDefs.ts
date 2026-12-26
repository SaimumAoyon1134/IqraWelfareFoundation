import { ACTIVITY_CATEGORIES, DESIGNATIONS, EVENT_CATEGORIES, GALLERY_CATEGORIES, PROJECT_CATEGORIES, PROJECT_STATUSES, VIDEO_CATEGORIES, type AdminRecord } from "../../../types/admin";
import type { PublishStatus } from "../../../types/api";
import { SLUG, type FormErrors } from "./forms";
import { optionsOf, type FieldDef, type Values } from "./schema";

/** Everything the generic editor needs to know about one kind of content. */
export interface ResourceDef {
  /** API path */
  resource: string;
  /** Screen path */
  adminPath: string;
  /** "activity": used in messages */
  singular: string;
  /** "all activities" */
  listLabel: string;
  newHeading: string;
  perms: { read: string; create: string; publish: string; delete: string };
  fields: FieldDef[];
  defaults?: Values;
  cross?: (v: Values) => FormErrors;
  /** The publication status (projects keep it in `publishStatus`) */
  publication?: (r: AdminRecord) => PublishStatus;
  heading: (r: AdminRecord) => string;
  publicPath?: (r: AdminRecord) => string | null;
}

export const publicationOf = (def: ResourceDef, r: AdminRecord): PublishStatus => def.publication?.(r) ?? r.status;

const str = (v: unknown) => (typeof v === "string" ? v : "");
const loc = (r: AdminRecord, key: string): string => ((r[key] as { en?: string } | undefined)?.en ?? "");
const slugField: FieldDef = {
  kind: "text", name: "slug", label: "Web address", max: 120, createOnly: true, placeholder: "my-title-2026",
  hint: "Leave empty to create it from the English title. Lowercase letters, numbers and hyphens only. It cannot be changed later, so links never break.",
  check: (v) => (v.length < 3 || !SLUG.test(v.toLowerCase()) ? "Use lowercase letters, numbers and single hyphens (3 to 120 characters)." : null),
};

// ------------------------------------------------------------------ activities
export const ACTIVITY_DEF: ResourceDef = {
  resource: "activities", adminPath: "/admin/activities", singular: "activity", listLabel: "all activities", newHeading: "New activity",
  perms: { read: "activities:read", create: "activities:create", publish: "activities:publish", delete: "activities:delete" },
  heading: (r) => loc(r, "title"),
  publicPath: (r) => `/activities/${str(r.slug)}`,
  fields: [
    { kind: "localized", name: "title", label: "Title", required: true, min: 3, max: 200 },
    { kind: "localized", name: "summary", label: "Short summary", required: true, min: 10, max: 300, multiline: true, rows: 3, hint: "One or two sentences, shown in lists." },
    { kind: "localized", name: "description", label: "Description", required: true, min: 10, max: 10000, multiline: true, rows: 10, hint: "Plain text. Leave an empty line between paragraphs." },
    { kind: "select", name: "category", label: "Category", required: true, options: optionsOf(ACTIVITY_CATEGORIES) },
    { kind: "date", name: "activityDate", label: "Date of the activity", nullable: true },
    { kind: "localized", name: "location", label: "Location", min: 2, max: 200, keep: true },
    { kind: "number", name: "beneficiaries", label: "People helped", min: 0, max: 100_000_000, nullable: true, hint: "Only enter a figure you have confirmed. Published activities feed the website's \"people reached\" counter." },
    { kind: "image", name: "coverImage", label: "Cover picture", nullable: true },
    { kind: "images", name: "gallery", label: "More pictures", max: 12, hint: "Up to 12. They appear in the activity's own gallery." },
    { kind: "localized", name: "impactSummary", label: "Impact summary", min: 10, max: 2000, multiline: true, rows: 4, keep: true },
    { kind: "list", name: "objectives", label: "Objectives", maxItems: 10, maxLen: 300, hint: "One per line, up to 10." },
    { kind: "list", name: "expectedImpact", label: "Expected impact", maxItems: 10, maxLen: 300, hint: "One per line, up to 10." },
    { kind: "checkbox", name: "featuredOnHome", label: "Show on the home page", hint: "Featured activities are highlighted on the home page." },
    slugField,
  ],
};

// ------------------------------------------------------------------ events
export const EVENT_DEF: ResourceDef = {
  resource: "events", adminPath: "/admin/events", singular: "event", listLabel: "all events", newHeading: "New event",
  perms: { read: "events:read", create: "events:create", publish: "events:publish", delete: "events:delete" },
  heading: (r) => loc(r, "title"),
  publicPath: (r) => `/news/${str(r.slug)}`,
  defaults: { category: "OTHER" },
  cross: (v) => {
    const e: FormErrors = {};
    const start = str(v.startDate); const end = str(v.endDate); const deadline = str(v.registrationDeadline);
    if (start && end && end < start) e.endDate = "The event cannot end before it starts.";
    if (start && deadline && deadline > start) e.registrationDeadline = "Registration must close before the event starts.";
    return e;
  },
  fields: [
    { kind: "localized", name: "title", label: "Title", required: true, min: 3, max: 200 },
    { kind: "localized", name: "summary", label: "Short summary", min: 10, max: 300, multiline: true, rows: 3, keep: true },
    { kind: "localized", name: "description", label: "Description", required: true, min: 10, max: 10000, multiline: true, rows: 10, hint: "Plain text. Leave an empty line between paragraphs." },
    { kind: "localized", name: "location", label: "Location", required: true, min: 2, max: 200 },
    { kind: "datetime", name: "startDate", label: "Starts", required: true, hint: "Bangladesh time." },
    { kind: "datetime", name: "endDate", label: "Ends", keep: true, hint: "Leave empty if it ends when it starts." },
    { kind: "datetime", name: "registrationDeadline", label: "Registration closes", nullable: true, hint: "Optional. Must be before the event starts." },
    { kind: "select", name: "category", label: "Category", required: true, options: optionsOf(EVENT_CATEGORIES) },
    { kind: "image", name: "coverImage", label: "Cover picture", nullable: true },
    slugField,
  ],
};

// ------------------------------------------------------------------ projects
export const PROJECT_DEF: ResourceDef = {
  resource: "projects", adminPath: "/admin/projects", singular: "project", listLabel: "all projects", newHeading: "New project",
  perms: { read: "projects:read", create: "projects:create", publish: "projects:publish", delete: "projects:delete" },
  publication: (r) => (r.publishStatus ?? "DRAFT") as PublishStatus,
  heading: (r) => loc(r, "title"),
  defaults: { category: "OTHER", status: "PLANNING", targetAmount: "0", progress: "0" },
  cross: (v) => {
    const e: FormErrors = {};
    const start = str(v.startDate); const end = str(v.expectedEndDate);
    if (start && end && end < start) e.expectedEndDate = "The expected end cannot be before the start.";
    return e;
  },
  fields: [
    { kind: "localized", name: "title", label: "Title", required: true, min: 3, max: 200 },
    { kind: "localized", name: "description", label: "Description", required: true, min: 10, max: 10000, multiline: true, rows: 10, hint: "Plain text. Leave an empty line between paragraphs." },
    { kind: "select", name: "category", label: "Category", required: true, options: optionsOf(PROJECT_CATEGORIES) },
    { kind: "select", name: "status", label: "Project stage", required: true, options: optionsOf(PROJECT_STATUSES), hint: "How far along the project is. This is separate from whether it is published." },
    { kind: "localized", name: "location", label: "Location", min: 2, max: 200, keep: true },
    { kind: "date", name: "startDate", label: "Start date", nullable: true },
    { kind: "date", name: "expectedEndDate", label: "Expected end date", nullable: true },
    { kind: "number", name: "targetAmount", label: "Funding target (BDT)", required: true, min: 0, max: 10_000_000_000, hint: "Whole taka. The amount raised is worked out automatically from confirmed donations: it cannot be typed in." },
    { kind: "number", name: "progress", label: "Progress (%)", required: true, min: 0, max: 100, hint: "0 to 100." },
    { kind: "number", name: "beneficiaries", label: "People helped", min: 0, max: 100_000_000, nullable: true },
    { kind: "image", name: "coverImage", label: "Cover picture", nullable: true },
    { kind: "list", name: "objectives", label: "Objectives", maxItems: 10, maxLen: 300, hint: "One per line, up to 10." },
    slugField,
  ],
};

// ------------------------------------------------------------------ team members
const SOCIAL_HOSTS = {
  facebook: ["facebook.com", "www.facebook.com", "fb.com", "www.fb.com"],
  linkedin: ["linkedin.com", "www.linkedin.com"],
  x: ["x.com", "www.x.com", "twitter.com", "www.twitter.com"],
  youtube: ["youtube.com", "www.youtube.com"],
  instagram: ["instagram.com", "www.instagram.com"],
} as const;
/** Same rule as the server: https, on the network's own domain. */
export const socialCheck = (network: keyof typeof SOCIAL_HOSTS) => (v: string): string | null => {
  const bad = `Use an https link to ${network === "x" ? "X (x.com)" : network}.`;
  try {
    const u = new URL(v);
    return u.protocol === "https:" && (SOCIAL_HOSTS[network] as readonly string[]).includes(u.hostname.toLowerCase()) ? null : bad;
  } catch {
    return bad;
  }
};
const social = (network: keyof typeof SOCIAL_HOSTS, label: string): FieldDef => ({
  kind: "text", name: `socialLinks.${network}`, label, max: 300, inputType: "url", placeholder: `https://${network === "x" ? "x.com" : `${network}.com`}/...`, check: socialCheck(network),
});

export const MEMBER_DEF: ResourceDef = {
  resource: "organization-members", adminPath: "/admin/members", singular: "team member", listLabel: "all team members", newHeading: "New team member",
  perms: { read: "members:read", create: "members:create", publish: "members:publish", delete: "members:delete" },
  heading: (r) => loc(r, "name"),
  defaults: { displayOrder: "0" },
  fields: [
    { kind: "localized", name: "name", label: "Name", required: true, min: 2, max: 100 },
    { kind: "select", name: "designation", label: "Position", required: true, options: optionsOf(DESIGNATIONS) },
    { kind: "number", name: "displayOrder", label: "Display order", min: 0, max: 10000, hint: "Lower numbers appear first on the website." },
    { kind: "image", name: "profileImage", label: "Photo", nullable: true },
    { kind: "localized", name: "biography", label: "Biography", min: 10, max: 2000, multiline: true, rows: 5, keep: true },
    { kind: "text", name: "email", label: "Email (private)", max: 254, inputType: "email", nullable: true, hint: "Private: never shown on the website.", check: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? null : "Enter a valid email address.") },
    { kind: "text", name: "phone", label: "Phone (private)", max: 20, inputType: "tel", nullable: true, hint: "Private: never shown on the website.", check: (v) => (/^\+?[0-9\s-]{7,16}$/.test(v) ? null : "Enter a valid phone number.") },
    social("facebook", "Facebook"), social("linkedin", "LinkedIn"), social("x", "X (Twitter)"), social("youtube", "YouTube"), social("instagram", "Instagram"),
  ],
};

// ------------------------------------------------------------------ history
export const HISTORY_DEF: ResourceDef = {
  resource: "history", adminPath: "/admin/history", singular: "milestone", listLabel: "all milestones", newHeading: "New milestone",
  perms: { read: "history:read", create: "history:create", publish: "history:publish", delete: "history:delete" },
  heading: (r) => loc(r, "title"),
  publicPath: () => "/about",
  defaults: { displayOrder: "0" },
  fields: [
    { kind: "text", name: "year", label: "Year or date", max: 12, nullable: true, placeholder: "2019", hint: "Optional. A year such as 2019." },
    { kind: "localized", name: "title", label: "Title", required: true, min: 3, max: 200 },
    { kind: "localized", name: "text", label: "What happened", required: true, min: 10, max: 1000, multiline: true, rows: 5 },
    { kind: "number", name: "displayOrder", label: "Display order", min: 0, max: 10000, hint: "Lower numbers appear first on the timeline." },
  ],
};

// ------------------------------------------------------------------ photo gallery (edit only: photos are added through the upload screen)
export const GALLERY_DEF: ResourceDef = {
  resource: "gallery", adminPath: "/admin/gallery", singular: "photo", listLabel: "all photos", newHeading: "Upload photos",
  perms: { read: "gallery:read", create: "gallery:upload", publish: "gallery:publish", delete: "gallery:delete" },
  heading: (r) => loc(r, "title"),
  publicPath: () => "/gallery",
  fields: [
    { kind: "localized", name: "title", label: "Title", required: true, min: 3, max: 200 },
    { kind: "localized", name: "description", label: "Description", min: 1, max: 1000, multiline: true, rows: 3, keep: true },
    { kind: "select", name: "category", label: "Category", required: true, options: optionsOf(GALLERY_CATEGORIES) },
    { kind: "select", name: "event", label: "Event", optionsFrom: "events", blankLabel: "Not linked to an event", nullable: true, hint: "Optional: link the photo to an event." },
  ],
};

// ------------------------------------------------------------------ videos (edit only: videos are added through the video form)
export const VIDEO_DEF: ResourceDef = {
  resource: "videos", adminPath: "/admin/videos", singular: "video", listLabel: "all videos", newHeading: "Add a video",
  perms: { read: "videos:read", create: "videos:upload", publish: "videos:publish", delete: "videos:delete" },
  heading: (r) => loc(r, "title"),
  publicPath: () => "/gallery/videos",
  fields: [
    { kind: "localized", name: "title", label: "Title", required: true, min: 3, max: 200 },
    { kind: "localized", name: "description", label: "Description", min: 10, max: 1000, multiline: true, rows: 4, keep: true },
    { kind: "select", name: "category", label: "Category", required: true, options: optionsOf(VIDEO_CATEGORIES) },
  ],
};

export const ALL_DEFS = [ACTIVITY_DEF, EVENT_DEF, PROJECT_DEF, MEMBER_DEF, HISTORY_DEF, GALLERY_DEF, VIDEO_DEF];
