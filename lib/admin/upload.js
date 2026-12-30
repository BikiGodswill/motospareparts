// browser only: validate, compress, upload with progress
import { browserDb } from "@/lib/supabase/browser";
import { slugify } from "@/lib/utils";

const ACCEPT = ["image/jpeg", "image/png", "image/webp", "image/avif"];

function draw(bitmap, max) {
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas;
}
const toBlob = (canvas, type) => new Promise((resolve) => canvas.toBlob(resolve, type, 0.82));

export async function uploadImage(file, { folder, name, onProgress }) {
  if (!ACCEPT.includes(file.type)) throw new Error("Only JPG, PNG, WebP or AVIF images");
  if (file.size > 25 * 1024 * 1024) throw new Error("Image is larger than 25 MB");
  const bitmap = await createImageBitmap(file).catch(() => { throw new Error("This file is not a readable image"); });
  const canvas = draw(bitmap, 2000);
  let blob = await toBlob(canvas, "image/webp");
  if (blob?.type !== "image/webp") blob = await toBlob(canvas, "image/jpeg");
  const blur = draw(bitmap, 12).toDataURL("image/jpeg", 0.5);
  const path = `${folder}/${slugify(name) || "photo"}-${crypto.randomUUID().slice(0, 8)}.${blob.type === "image/webp" ? "webp" : "jpg"}`;

  const { data: { session } } = await browserDb().auth.getSession();
  if (!session) throw new Error("Your session expired. Sign in again.");
  await new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/media/${path}`);
    xhr.setRequestHeader("Authorization", `Bearer ${session.access_token}`);
    xhr.setRequestHeader("apikey", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
    xhr.setRequestHeader("Content-Type", blob.type);
    xhr.setRequestHeader("cache-control", "max-age=31536000");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status})`)));
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.send(blob);
  });
  return { path, url: browserDb().storage.from("media").getPublicUrl(path).data.publicUrl, width: canvas.width, height: canvas.height, blur };
}
