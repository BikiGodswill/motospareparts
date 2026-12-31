"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole, MANAGERS } from "@/lib/auth";
import { RESOURCES } from "@/lib/admin/resources";
import { attempt, must } from "@/lib/admin/result";
import { slugify } from "@/lib/utils";

export async function saveResource(key, id, _previous, form) {
  const resource = RESOURCES[key];
  const { db } = await requireRole();
  let created = false;
  const result = await attempt(async () => {
    const row = {};
    for (const field of resource.fields) {
      const raw = String(form.get(field.name) ?? "").trim();
      if (field.type === "checkbox") row[field.name] = form.get(field.name) === "on";
      else if (field.type === "number") row[field.name] = Number.parseInt(raw, 10) || 0;
      else row[field.name] = raw || null;
      if (field.required && !row[field.name]) throw new Error(`${field.label} is required`);
    }
    if (key === "categories" && row.parent_id) {
      const parent = must(await db.from("categories").select("parent_id").eq("id", row.parent_id).single());
      if (row.parent_id === id || parent.parent_id) throw new Error("The parent must be a different, main category");
    }
    if (resource.slugFrom) row.slug = slugify(row.slug || row[resource.slugFrom]);
    if (key === "blog" && row.is_published) {
      const old = id ? must(await db.from("blog_posts").select("published_at").eq("id", id).single()) : null;
      row.published_at = old?.published_at || new Date().toISOString();
    }
    if (id) must(await db.from(resource.table).update(row).eq("id", id).select("id").single());
    else { must(await db.from(resource.table).insert(row)); created = true; }
    revalidatePath("/", "layout");
  });
  if (created) redirect(`/admin/${key}`);
  return result;
}

export async function deleteResource(key, id) {
  const { db } = await requireRole();
  const result = await attempt(async () => {
    must(await db.from(RESOURCES[key].table).delete().eq("id", id));
    revalidatePath("/", "layout");
  }, "Deleted");
  if (result.ok) redirect(`/admin/${key}`);
  return result;
}

const PUBLIC_FIELDS = ["business_name", "category_label", "email", "location", "markets", "currency", "whatsapp", "messenger_url", "facebook_url", "instagram_url", "youtube_url", "business_hours", "logo_url", "favicon_url", "hero_image_url", "seo_title", "seo_description", "about_body", "faq_body", "privacy_body", "terms_body"];
const PRIVATE_FIELDS = ["quote_recipient", "sender_name", "sender_email", "response_notice"];
const REQUIRED = ["business_name", "category_label", "email", "location", "markets", "currency"];

export async function saveSettings(_previous, form) {
  const { db } = await requireRole(MANAGERS);
  return attempt(async () => {
    const pick = (names) => Object.fromEntries(names.map((n) => [n, String(form.get(n) ?? "").trim() || null]));
    const open = pick(PUBLIC_FIELDS), secret = pick(PRIVATE_FIELDS);
    for (const name of REQUIRED) if (!open[name]) throw new Error(`${name.replace("_", " ")} is required`);
    open.currency = open.currency.toUpperCase();
    new Intl.NumberFormat("en-US", { style: "currency", currency: open.currency }); // throws if invalid
    for (const name of ["messenger_url", "facebook_url", "instagram_url", "youtube_url"])
      if (open[name] && !/^https:\/\//.test(open[name])) throw new Error("Links must start with https://");
    for (const value of [open.email, secret.quote_recipient, secret.sender_email])
      if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new Error(`Invalid email address: ${value}`);
    must(await db.from("site_settings").update(open).eq("id", 1).select("id").single());
    must(await db.from("private_settings").update(secret).eq("id", 1).select("id").single());
    revalidatePath("/", "layout");
  });
}
