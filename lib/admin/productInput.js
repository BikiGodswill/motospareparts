import { z } from "zod";
import { slugify } from "../utils.js";

const blank = (v) => (typeof v === "string" && v.trim() === "" ? null : v);
const optional = (max = 200) => z.preprocess(blank, z.string().trim().max(max).nullable().optional()).transform((v) => v ?? null);
const money = z.preprocess(blank, z.coerce.number().min(0).max(99999999).nullable().optional()).transform((v) => v ?? null);

const productSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(160),
  listing: z.enum(["inventory", "catalogue"]).default("inventory"),
  manufacturer: optional(120), oem_number: optional(80), product_type: optional(80),
  slug: optional(80), brand_id: z.preprocess(blank, z.string().uuid().nullable().optional()).transform((v) => v ?? null),
  sku: optional(80), part_number: optional(80), price: money, sale_price: money,
  currency: z.preprocess(blank, z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "Currency is a 3-letter code").nullable().optional()).transform((v) => v ?? null),
  stock_status: z.enum(["in_stock", "out_of_stock", "on_order"]),
  condition: z.preprocess(blank, z.enum(["new", "used", "refurbished"]).nullable().optional()).transform((v) => v ?? null),
  description: optional(20000), notes: optional(4000), location: optional(), seo_title: optional(70), seo_description: optional(170),
});

const lines = (text) => String(text ?? "").split("\n").map((l) => l.trim()).filter(Boolean);

export function parseCompatibility(text) {
  return lines(text).map((line) => {
    const [make, model, from, to, engine, variant] = line.split("|").map((p) => p.trim());
    const year = (v) => {
      if (!v) return null;
      if (!/^(19|20)\d{2}$/.test(v)) throw new Error(`Invalid year in: ${line}`);
      return Number(v);
    };
    const year_from = year(from), year_to = year(to);
    if (!make) throw new Error(`Missing make in: ${line}`);
    if (year_from && year_to && year_to < year_from) throw new Error(`Year range is reversed in: ${line}`);
    return { make, model: model || null, year_from, year_to, ...(engine && { engine }), ...(variant && { variant }) };
  });
}

export function parseSpecifications(text) {
  return lines(text).map((line) => {
    const at = line.indexOf(":");
    const label = line.slice(0, at).trim(), value = line.slice(at + 1).trim();
    if (at < 1 || !value) throw new Error(`Use "Label: Value" in: ${line}`);
    return { label, value };
  });
}

export function parseProduct(form) {
  const result = productSchema.safeParse(Object.fromEntries(form));
  if (!result.success) throw new Error(result.error.issues.map((i) => `${i.path[0]}: ${i.message}`).join("; "));
  const data = result.data;
  data.slug = slugify(data.slug || data.name);
  if (!data.slug) throw new Error("Enter a URL slug using letters or numbers");
  if (data.sale_price !== null && (data.price === null || data.sale_price > data.price)) throw new Error("Sale price needs a regular price and cannot exceed it");
  data.tags = [...new Set(String(form.get("tags") || "").split(",").map((t) => t.trim()).filter(Boolean))].slice(0, 30);
  data.is_published = form.get("is_published") === "on";
  data.is_featured = form.get("is_featured") === "on";
  return { data, categories: form.getAll("categories"), compat: parseCompatibility(form.get("compatibility")), specs: parseSpecifications(form.get("specifications")) };
}
