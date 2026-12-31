"use server";
import { revalidatePath } from "next/cache";
import { requireRole, MANAGERS } from "@/lib/auth";
import { attempt, must, friendly } from "@/lib/admin/result";
import { fetchImage, optimise } from "@/lib/catalogue/fetchImage";
import { NhtsaVehicleProvider } from "@/lib/catalogue/providers";
import { matchingProducts } from "@/lib/admin/catalogueQuery";
import { slugify } from "@/lib/utils";

export async function importBatch(rows, source, dry) {
  const { db } = await requireRole();
  try {
    const clean = rows.map(({ image_url, ...row }) => row); // images are handled separately
    const results = must(await db.rpc("import_catalogue", { p_rows: clean, p_source: source, p_dry: Boolean(dry) }));
    if (!dry) revalidatePath("/admin", "layout");
    return { ok: true, results };
  } catch (error) {
    console.error(error);
    return { ok: false, message: friendly(error) };
  }
}

export async function copySourceImage(productId, address, alt) {
  const { db } = await requireRole();
  return attempt(async () => {
    const allowed = must(await db.from("product_sources").select("id").eq("product_id", productId).eq("image_reuse", true).limit(1));
    if (!allowed.length) throw new Error("This source is not marked as permitting image reuse");
    const image = await optimise(await fetchImage(address));
    const path = `products/${slugify(alt) || "part"}-${crypto.randomUUID().slice(0, 8)}.${image.ext}`;
    must(await db.storage.from("media").upload(path, image.bytes, { contentType: image.type, cacheControl: "31536000" }));
    const url = db.storage.from("media").getPublicUrl(path).data.publicUrl;
    must(await db.from("product_images").insert({ product_id: productId, path, url, alt: alt.slice(0, 200), width: image.width, height: image.height }));
  }, "Image copied");
}

// action: publish, unpublish, inventory, catalogue, category, brand, delete
export async function bulkProducts({ ids, filter, action, value }) {
  const { db } = await requireRole(action === "delete" ? MANAGERS : undefined);
  let count = 0;
  const result = await attempt(async () => {
    let targets = ids || [];
    if (filter) {
      for (let from = 0; ; from += 1000) {
        const page = must(await matchingProducts(db, filter, "id").order("id").range(from, from + 999));
        targets.push(...page.map((p) => p.id));
        if (page.length < 1000) break;
      }
    }
    count = targets.length;
    if (!count) throw new Error("Select at least one product");
    if ((action === "category" || action === "brand") && !value) throw new Error(`Choose a ${action} first`);
    const changes = { publish: { is_published: true }, unpublish: { is_published: false }, inventory: { listing: "inventory", stock_status: "in_stock" },
      catalogue: { listing: "catalogue" }, brand: { brand_id: value } }[action];
    for (let i = 0; i < targets.length; i += 200) {
      const part = targets.slice(i, i + 200);
      if (changes) must(await db.from("products").update(changes).in("id", part));
      else if (action === "category") {
        must(await db.from("product_categories").delete().in("product_id", part));
        must(await db.from("product_categories").insert(part.map((product_id) => ({ product_id, category_id: value }))));
        must(await db.from("products").update({ updated_at: new Date().toISOString() }).in("id", part));
      } else if (action === "delete") {
        const images = must(await db.from("product_images").select("path").in("product_id", part));
        must(await db.from("products").delete().in("id", part));
        if (images.length) await db.storage.from("media").remove(images.map((x) => x.path));
      } else throw new Error("Unknown action");
    }
    revalidatePath("/", "layout");
  });
  return result.ok ? { ok: true, message: `Done: ${count} product(s)` } : result;
}

export async function importVehicles(_previous, form) {
  const { db } = await requireRole();
  let added = 0;
  const result = await attempt(async () => {
    const make = String(form.get("make") || "").trim().slice(0, 60);
    const from = Number(form.get("from")), to = Number(form.get("to") || from);
    if (!make || !(from >= 1950 && to >= from && to <= 2100)) throw new Error("Enter a make and a valid year range");
    if (to - from > 14) throw new Error("Import at most 15 years at a time");
    const have = new Set();
    for (let year = from; year <= to; year++) {
      const records = await new NhtsaVehicleProvider(make, year).records();
      const old = must(await db.from("vehicles").select("model").ilike("make", make.replace(/[%_\\]/g, "")).eq("year", year));
      old.forEach((v) => have.add(`${v.model.toLowerCase()}|${year}`));
      const fresh = records.filter((r) => !have.has(`${r.model.toLowerCase()}|${year}`) && have.add(`${r.model.toLowerCase()}|${year}`));
      if (fresh.length) must(await db.from("vehicles").insert(fresh));
      added += fresh.length;
    }
    revalidatePath("/admin/vehicles");
  });
  return result.ok ? { ok: true, message: added ? `Added ${added} vehicle(s)` : "No new vehicles found for that make and range" } : result;
}

export async function addVehicle(_previous, form) {
  const { db } = await requireRole();
  return attempt(async () => {
    const text = (n) => String(form.get(n) || "").trim().slice(0, 80);
    const row = { make: text("make"), model: text("model"), year: Number(text("year")), engine: text("engine"), variant: text("variant"), source: "Added by administrator" };
    if (!row.make || !row.model || !row.year) throw new Error("Make, model and year are required");
    must(await db.from("vehicles").insert(row));
    revalidatePath("/admin/vehicles");
  }, "Vehicle added");
}

export async function deleteVehicle(id) {
  const { db } = await requireRole();
  return attempt(async () => {
    must(await db.from("vehicles").delete().eq("id", id));
    revalidatePath("/admin/vehicles");
  }, "Deleted");
}
