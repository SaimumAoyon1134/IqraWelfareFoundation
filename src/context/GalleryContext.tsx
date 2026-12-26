import { useMemo } from "react";
import { createResourceContext } from "./createResourceContext";
import { galleryService } from "@/services/galleryService";
import type { GalleryPhoto, GalleryVideo } from "@/types/content";

const { Provider, useResource } = createResourceContext("Gallery", galleryService.getAll);
export const GalleryProvider = Provider;

const NO_PHOTOS: GalleryPhoto[] = [];
const NO_VIDEOS: GalleryVideo[] = [];

export function useGallery() {
  const { data, loading, error, reload } = useResource();
  const photos = data?.photos ?? NO_PHOTOS;
  const videos = data?.videos ?? NO_VIDEOS;
  return useMemo(() => ({ photos, videos, loading, error, reload }), [photos, videos, loading, error, reload]);
}
