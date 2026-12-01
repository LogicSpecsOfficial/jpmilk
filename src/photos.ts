import { getSupabase } from "./supabaseClient";

const BUCKET = "carton-photos";
const MAX_BYTES = 10 * 1024 * 1024;
const MAX_EDGE = 2400;

export class PhotoTooBigError extends Error {
  constructor() {
    super("photo-too-big");
  }
}

export async function prepareCartonFile(file: File): Promise<{ blob: Blob; contentType: string }> {
  if (file.size > MAX_BYTES * 4) throw new PhotoTooBigError();
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) {
    if (file.size > MAX_BYTES) throw new PhotoTooBigError();
    return { blob: file, contentType: file.type || "application/octet-stream" };
  }
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    if (file.size > MAX_BYTES) throw new PhotoTooBigError();
    return { blob: file, contentType: file.type || "application/octet-stream" };
  }
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => (result ? resolve(result) : reject(new Error("encode"))), "image/jpeg", 0.86);
  });
  if (blob.size > MAX_BYTES) throw new PhotoTooBigError();
  return { blob, contentType: "image/jpeg" };
}

export async function uploadCarton(userId: string, productId: string, file: { blob: Blob; contentType: string }): Promise<string> {
  const extension = file.contentType === "image/png" ? "png" : file.contentType === "image/webp" ? "webp" : "jpg";
  const path = `${userId}/${productId}.${extension}`;
  const { error } = await getSupabase().storage.from(BUCKET).upload(path, file.blob, {
    contentType: file.contentType,
    upsert: true,
  });
  if (error) throw error;
  return path;
}

export async function signedPhotoUrls(paths: string[]): Promise<Record<string, string>> {
  const unique = [...new Set(paths.filter(Boolean))];
  if (unique.length === 0) return {};
  const { data, error } = await getSupabase().storage.from(BUCKET).createSignedUrls(unique, 60 * 60);
  if (error) throw error;
  const urls: Record<string, string> = {};
  for (const item of data ?? []) {
    if (item.path && item.signedUrl) urls[item.path] = item.signedUrl;
  }
  return urls;
}

export async function removeCartonPhotos(paths: string[]): Promise<void> {
  const unique = [...new Set(paths.filter(Boolean))];
  if (unique.length === 0) return;
  const { error } = await getSupabase().storage.from(BUCKET).remove(unique);
  if (error) throw error;
}
