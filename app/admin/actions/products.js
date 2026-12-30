"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole, MANAGERS } from "@/lib/auth";
import { parseProduct } from "@/lib/admin/productInput";
import { attempt, must } from "@/lib/admin/result";

export async function saveProduct(id, _previous, form) {
  const { db } = await requireRole();
  let newId = null;
  const result = await attempt(async () => {
    const { data, categories, compat, specs } = parseProduct(form);
    const saved = must(await db.rpc("save_product", { p_id: id, p_data: data, p_categories: categories, p_compat: compat, p_specs: specs }));
    const photos = String(form.get("photos") || "").split(",").filter(Boolean);
    // keep the chosen order, so the first photo becomes the main one
    if (!id) for (const [position, photo] of photos.entries())
      must(await db.from("product_images").update({ product_id: saved, position }).eq("id", photo).is("product_id", null));
    if (!id) newId = saved;
    revalidatePath("/", "layout");
  });
  if (newId) redirect(`/admin/products/${newId}`);
  return result;
}

export async function setArchived(id, archived) {
  const { db } = await requireRole();
  return attempt(async () => {
    must(await db.from("products").update({ archived_at: archived ? new Date().toISOString() : null }).eq("id", id).select("id").single());
    revalidatePath("/", "layout");
  }, archived ? "Archived" : "Restored");
}

export async function deleteProduct(id) {
  const { db } = await requireRole(MANAGERS);
  const result = await attempt(async () => {
    const images = must(await db.from("product_images").select("path").eq("product_id", id));
    must(await db.from("products").delete().eq("id", id).select("id").single());
    if (images.length) await db.storage.from("media").remove(images.map((i) => i.path));
    revalidatePath("/", "layout");
  }, "Deleted");
  if (result.ok) redirect("/admin/products");
  return result;
}
