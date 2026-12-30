"use server";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { attempt, must } from "@/lib/admin/result";

const VALID = /^(products|library|content)\/[a-z0-9-]+\.(webp|jpg|png|avif)$/;

// target: "product" (with productId), "library" or "gallery"
export async function registerUpload(target, productId, file) {
  const { db } = await requireRole();
  let id = null;
  const result = await attempt(async () => {
    if (!VALID.test(file.path)) throw new Error("Invalid file path");
    const url = db.storage.from("media").getPublicUrl(file.path).data.publicUrl;
    const size = { width: Number(file.width) || null, height: Number(file.height) || null };
    if (target === "gallery") must(await db.from("gallery_images").insert({ image_url: url, alt: file.alt?.slice(0, 200), ...size }));
    else {
      const last = productId ? must(await db.from("product_images").select("position").eq("product_id", productId).order("position", { ascending: false }).limit(1)) : [];
      id = must(await db.from("product_images").insert({
        product_id: target === "product" ? productId : null, path: file.path, url, alt: file.alt?.slice(0, 200),
        blur_data_url: file.blur?.startsWith("data:image/") ? file.blur.slice(0, 4000) : null, position: (last[0]?.position ?? -1) + 1, ...size,
      }).select("id").single()).id;
    }
    revalidatePath("/", "layout");
  }, "Uploaded");
  return { ...result, id };
}

export async function updateImage(id, _previous, form) {
  const { db } = await requireRole();
  return attempt(async () => {
    const text = (n) => String(form.get(n) || "").trim().slice(0, 300) || null;
    must(await db.from("product_images").update({ alt: text("alt"), caption: text("caption") }).eq("id", id).select("id").single());
    revalidatePath("/", "layout");
  });
}

export async function replaceImage(id, file) {
  const { db } = await requireRole();
  return attempt(async () => {
    if (!VALID.test(file.path)) throw new Error("Invalid file path");
    const old = must(await db.from("product_images").select("path").eq("id", id).single());
    must(await db.from("product_images").update({
      path: file.path, url: db.storage.from("media").getPublicUrl(file.path).data.publicUrl,
      width: file.width, height: file.height, blur_data_url: file.blur,
    }).eq("id", id));
    await db.storage.from("media").remove([old.path]);
    revalidatePath("/", "layout");
  }, "Replaced");
}

export async function deleteImage(id) {
  const { db } = await requireRole();
  return attempt(async () => {
    const image = must(await db.from("product_images").delete().eq("id", id).select("path").single());
    await db.storage.from("media").remove([image.path]);
    revalidatePath("/", "layout");
  }, "Deleted");
}

// position 0 is the primary image
export async function reorderImages(ids) {
  const { db } = await requireRole();
  return attempt(async () => {
    for (const [position, id] of ids.entries()) must(await db.from("product_images").update({ position }).eq("id", id));
    revalidatePath("/", "layout");
  }, "Order saved");
}

export async function assignPhotos(productId, ids) {
  const { db } = await requireRole();
  return attempt(async () => {
    const last = must(await db.from("product_images").select("position").eq("product_id", productId).order("position", { ascending: false }).limit(1));
    let position = (last[0]?.position ?? -1) + 1;
    for (const id of ids) must(await db.from("product_images").update({ product_id: productId, position: position++ }).eq("id", id));
    revalidatePath("/", "layout");
  }, "Photos assigned");
}
