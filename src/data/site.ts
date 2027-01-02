import type { NavEntry, NavItem } from "@/types";

/** Primary navigation. Groups render as dropdowns (desktop) and labelled sections (mobile). */
export const NAV: readonly NavEntry[] = [
  { key: "home", path: "/" },
  {
    key: "groupAbout",
    children: [
      { key: "about", path: "/about" },
      { key: "body", path: "/organizational-body" },
      { key: "membership", path: "/membership", end: true },
      { key: "members", path: "/members" },
    ],
  },
  { key: "activities", path: "/activities" },
  { key: "blog", path: "/blog" },
  {
    key: "groupUpdates",
    children: [
      { key: "news", path: "/news" },
      { key: "notices", path: "/notices" },
    ],
  },
  {
    key: "gallery",
    children: [
      { key: "photos", path: "/gallery", end: true },
      { key: "videos", path: "/gallery/videos" },
    ],
  },
  { key: "contact", path: "/contact" },
];

/** Shown as the gold call-to-action button in the navbar. */
export const DONATE_ITEM: NavItem = { key: "donate", path: "/donations" };

/** Every top-level page, used to register routes. */
export const ALL_PAGES: readonly NavItem[] = [
  ...NAV.flatMap((e) => ("children" in e ? e.children : [e])),
  DONATE_ITEM,
];

/**
 * Official details. Leave empty until the foundation provides verified information:
 * the footer shows a "will be published" note instead of invented contacts.
 */
export const SITE = {
  url: import.meta.env.VITE_SITE_URL ?? "https://iqrawelfarefoundation.com",
  email: "welfarefoundationiqra@gmail.com",
  phone: "01323073675",
  address: "Amena Villa, Vill: Shovarampur (2), P. O: Chanderchar, Upazila: Homna, Dist: Cumilla, Bangladesh",
  /** Google Maps embed URL: Maps > Share > Embed a map > copy the src="..." value. Leave empty until the address is verified. */
  mapEmbedUrl:"https://www.google.com/maps?q=23.6812594,91.0241647&output=embed",
};


/** Social profiles render only when a verified URL is set. */
export const SOCIALS: { kind: "facebook" | "youtube" | "instagram"; label: string; url: string }[] = [
  { kind: "facebook", label: "Facebook", url: "" },
  { kind: "youtube", label: "YouTube", url: "" },
  { kind: "instagram", label: "Instagram", url: "" },
];
