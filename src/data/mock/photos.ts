import { placeholderImage } from "@/utils/placeholder";
import { formatNumber } from "@/utils/format";
import type { GalleryPhoto, PhotoCategory } from "@/types/content";

type Tone = "green" | "gold" | "mist";
const SPEC: [PhotoCategory, number, number, Tone][] = [
  ["relief", 1200, 800, "green"], ["education", 800, 1100, "gold"], ["community", 900, 900, "mist"],
  ["events", 1200, 800, "gold"], ["relief", 800, 1100, "mist"], ["community", 1200, 800, "green"],
  ["education", 900, 900, "green"], ["events", 800, 1100, "green"], ["relief", 1200, 800, "gold"],
  ["community", 800, 1100, "gold"], ["education", 1200, 800, "mist"], ["events", 900, 900, "mist"],
];

/**
 * SAMPLE photos (generated placeholders). Replace each entry with a real photo:
 *   src: "/images/gallery/photo-01.webp", width/height = the file's real size,
 *   optional srcSet for several widths, and a descriptive alt text in both languages.
 */
export const PHOTOS: GalleryPhoto[] = SPEC.map(([category, width, height, tone], i) => ({
  id: `p${i + 1}`,
  src: placeholderImage(70 + i, tone, width, height),
  alt: { en: `Sample photo ${i + 1}`, bn: `নমুনা ছবি ${formatNumber(i + 1, "bn")}` },
  category, width, height, isSample: true,
}));
