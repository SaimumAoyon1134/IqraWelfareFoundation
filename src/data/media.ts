import { placeholderImage } from "@/utils/placeholder";

/** Set to a real photo path (e.g. "/images/hero.webp") when available. Put files in /public/images. */
export const HERO_IMAGE: string | null = null;
export const heroSrc = HERO_IMAGE ?? placeholderImage(7, "green", 1600, 900);
export const ABOUT_IMAGE: string | null = null;
export const aboutSrc = ABOUT_IMAGE ?? placeholderImage(21, "mist", 800, 1000);
 
