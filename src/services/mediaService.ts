import { api } from "./api";
import type { ApiResponse } from "@/types";
import type { AdminRecord } from "@/types/admin";

export interface UploadResult { id: string; url: string; publicId: string; width?: number; height?: number; bytes?: number }

async function upload(kind: "images" | "documents", file: File, onProgress?: (percent: number) => void): Promise<UploadResult> {
  const form = new FormData();
  form.append("file", file);
  const { data } = await api.post<ApiResponse<UploadResult>>(`/media/${kind}`, form, {
    requiresAuth: true,
    // Without this, the default JSON header would make the request body JSON instead of a file upload.
    // The browser replaces the value with the correct one (including the boundary).
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 120_000,
    onUploadProgress: (e) => { if (e.total) onProgress?.(Math.min(100, Math.round((e.loaded / e.total) * 100))); },
  });
  return data.data;
}

export interface VideoSlot { publicId: string; uploadUrl: string; fields: Record<string, string | number>; maxBytes: number; allowedFormats: string[] }
const MULTIPART = { "Content-Type": "multipart/form-data" } as const;

export const mediaService = {
  /** JPEG, PNG or WebP up to 5 MB. The server checks the real file type, not the name. */
  uploadImage: (file: File, onProgress?: (percent: number) => void) => upload("images", file, onProgress),
  /** PDF up to 10 MB. */
  uploadDocument: (file: File, onProgress?: (percent: number) => void) => upload("documents", file, onProgress),
  /** Removes an upload that was never saved into an item. Safe to ignore failures: unused uploads are cleaned up anyway. */
  async discard(uploadId: string): Promise<void> {
    await api.delete(`/media/${uploadId}`, { requiresAuth: true });
  },
  /**
   * Several photos at once, each becoming its own draft that shares the title, category and event given.
   * Everything is checked on the server before anything is stored; one bad file rejects the whole request.
   */
  async uploadPhotos(files: File[], fields: Record<string, string>, onProgress?: (percent: number) => void): Promise<AdminRecord[]> {
    const form = new FormData();
    for (const [key, value] of Object.entries(fields)) if (value) form.append(key, value);
    for (const file of files) form.append("images", file);
    const { data } = await api.post<ApiResponse<AdminRecord[]>>("/gallery", form, {
      requiresAuth: true, headers: MULTIPART, timeout: 5 * 60_000,
      onUploadProgress: (e) => { if (e.total) onProgress?.(Math.min(100, Math.round((e.loaded / e.total) * 100))); },
    });
    return data.data;
  },

  /**
   * Uploads a video straight to Cloudinary (it can be 200 MB, so it does not pass through our server): ask the server for
   * a signed slot, send the file there WITHOUT our sign-in token, and return the id to save the video with.
   */
  async uploadVideo(file: File, onProgress?: (percent: number) => void): Promise<string> {
    const slot = (await api.post<ApiResponse<VideoSlot>>("/media/video-signature", undefined, { requiresAuth: true })).data.data;
    const form = new FormData();
    for (const [key, value] of Object.entries(slot.fields)) form.append(key, String(value));
    form.append("file", file); // the file goes last
    await api.post(slot.uploadUrl, form, {
      headers: MULTIPART, timeout: 30 * 60_000,
      onUploadProgress: (e) => { if (e.total) onProgress?.(Math.min(100, Math.round((e.loaded / e.total) * 100))); },
    });
    return slot.publicId;
  },
};
