import type { ReviewMedia } from "@/lib/reviews/types";

/*
 * Without a backend, media lives in localStorage as data URLs, which caps it
 * at a few MB in total. Images are downscaled and videos kept small. Replace
 * this file with uploads to Firebase Storage once the backend exists.
 */

export const MAX_MEDIA = 4;
export const MAX_VIDEO_BYTES = 3 * 1024 * 1024;
const MAX_IMAGE_EDGE = 1280;
const IMAGE_QUALITY = 0.8;

export class MediaError extends Error {}

function readAsDataUrl(file: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

async function downscaleImage(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(
    1,
    MAX_IMAGE_EDGE / Math.max(bitmap.width, bitmap.height),
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new MediaError("Couldn't read that image.");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", IMAGE_QUALITY);
}

export function mediaKind(file: File): ReviewMedia["kind"] | null {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";
  return null;
}

/** Checks a picked file; returns an error message, or null when it's fine. */
export function validateMediaFile(file: File) {
  const kind = mediaKind(file);
  if (!kind) return `${file.name} isn't an image or video.`;
  if (kind === "video" && file.size > MAX_VIDEO_BYTES) {
    return `${file.name} is too big. Videos can be up to 3 MB for now.`;
  }
  return null;
}

/** Turns a picked file into storable review media. */
export async function toReviewMedia(file: File): Promise<ReviewMedia> {
  const kind = mediaKind(file);
  if (!kind) throw new MediaError(`${file.name} isn't an image or video.`);
  const src =
    kind === "image" ? await downscaleImage(file) : await readAsDataUrl(file);
  return { id: crypto.randomUUID(), kind, src, alt: file.name };
}
