import { fetchList } from "./api";
import { cached } from "@/utils/cache";
import { PHOTOS } from "@/data/mock/photos";
import { VIDEOS } from "@/data/mock/videos";
import type { GalleryPhoto, GalleryVideo } from "@/types/content";

export interface GalleryBundle { photos: GalleryPhoto[]; videos: GalleryVideo[] }

export const galleryService = {
  /** GET /gallery and GET /videos */
  getAll: () =>
    cached<GalleryBundle>("gallery", async () => {
      const [photos, videos] = await Promise.all([
        fetchList<GalleryPhoto[]>("/gallery", PHOTOS),
        fetchList<GalleryVideo[]>("/videos", VIDEOS),
      ]);
      // The API reports missing optional values as null; the UI types expect them absent or numeric.
      return {
        photos: photos.map((p) => ({ ...p, srcSet: p.srcSet ?? undefined, width: p.width ?? 4, height: p.height ?? 3 })),
        videos,
      };
    }),
};
