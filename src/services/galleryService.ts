import { fetchResource } from "./api";
import { cached } from "@/utils/cache";
import { PHOTOS } from "@/data/mock/photos";
import { VIDEOS } from "@/data/mock/videos";
import type { GalleryPhoto, GalleryVideo } from "@/types/content";

export interface GalleryBundle { photos: GalleryPhoto[]; videos: GalleryVideo[] }

export const galleryService = {
  /** GET /gallery/photos and GET /gallery/videos */
  getAll: () =>
    cached<GalleryBundle>("gallery", async () => {
      const [photos, videos] = await Promise.all([
        fetchResource<GalleryPhoto[]>("/gallery/photos", PHOTOS),
        fetchResource<GalleryVideo[]>("/gallery/videos", VIDEOS),
      ]);
      return { photos, videos };
    }),
};
