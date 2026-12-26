import type { GalleryVideo } from "@/types/content";

/**
 * Add real videos here. `youtubeId` is the part after "v=" in a YouTube link.
 * Left empty on purpose: no placeholder IDs, so nobody else's video is shown by accident.
 *
 * {
 *   id: "v1", youtubeId: "XXXXXXXXXXX", category: "documentary",
 *   title: { en: "...", bn: "..." },
 *   description: { en: "...", bn: "..." },
 * },
 */
export const VIDEOS: GalleryVideo[] = [];
