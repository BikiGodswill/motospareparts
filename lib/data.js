import { cache } from "react";
import { permanentRedirect, notFound } from "next/navigation";
import { publicDb } from "./supabase/public";

export const PAGE_SIZE = 12;
export const CARD =
  "id,created_at,name,slug,sku,part_number,listing,price,sale_price,effective_price,currency,stock_status,tags,brands(name,slug),product_categories(categories(name,slug)),product_images(url,alt,blur_data_url,position)";

const must = ({ data, error }) => {
  if (error) throw error;
  return data;
};

export const getSettings = cache(async () =>
  must(await publicDb().from("site_settings").select("*").single()),
);
export const listCategories = cache(async () =>
  must(
    await publicDb()
      .from("categories")
      .select("*")
      .order("sort_order")
      .order("name"),
  ),
);
export const listBrands = cache(async () =>
  must(await publicDb().from("brands").select("*").order("name")),
);

export async function searchProducts(
  filters = {},
  { page = 1, size = PAGE_SIZE, sort = "newest" } = {},
) {
  const num = (v) =>
    v !== undefined && v !== "" && Number.isFinite(Number(v))
      ? Number(v)
      : null;
  const s = (v) =>
    typeof v === "string" && v.trim() ? v.trim().slice(0, 80) : null;
  const [column, ascending] = {
    newest: ["created_at", false],
    "price-asc": ["effective_price", true],
    "price-desc": ["effective_price", false],
    name: ["name", true],
  }[sort] || ["created_at", false];
  const from = (Math.max(1, num(page) || 1) - 1) * size;
  const { data, count, error } = await publicDb()
    .rpc(
      "search_products",
      {
        p_q: s(filters.q),
        p_category: s(filters.category),
        p_brand: s(filters.brand),
        p_make: s(filters.make),
        p_model: s(filters.model),
        p_year: num(filters.year),
        p_min: num(filters.min),
        p_max: num(filters.max),
        p_stock: s(filters.stock),
        p_condition: s(filters.condition),
      },
      { count: "exact" },
    )
    .select(CARD)
    .order(column, { ascending, nullsFirst: false })
    .range(from, from + size - 1);
  if (error && error.code !== "PGRST103") throw error; // PGRST103: page past the end
  return { products: data || [], total: count || 0 };
}

export async function featuredProducts(limit = 8) {
  return must(
    await publicDb()
      .from("products")
      .select(CARD)
      .eq("is_published", true)
      .is("archived_at", null)
      .order("is_featured", { ascending: false })
      .order("effective_price", { ascending: false, nullsFirst: false })
      .order("listing", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(limit),
  );
}

const DETAIL =
  "id,name,slug,sku,part_number,listing,manufacturer,oem_number,product_type,price,sale_price,effective_price,currency,stock_status,condition,description,notes,location,tags,seo_title,seo_description,updated_at,brand_id,brands(name,slug),product_categories(category_id,categories(name,slug)),product_images(url,alt,caption,width,height,blur_data_url,position),product_compatibility(make,model,year_from,year_to,engine,variant),product_specifications(label,value,sort_order)";

export const getProduct = cache(async (slug) =>
  must(
    await publicDb()
      .from("products")
      .select(DETAIL)
      .eq("slug", slug)
      .eq("is_published", true)
      .is("archived_at", null)
      .maybeSingle(),
  ),
);

export async function filterOptions() {
  const { makes, models } = must(await publicDb().rpc("fitment_options"));
  return { makes: makes.sort(), models: models.sort() };
}

export async function missing(path) {
  const { data } = await publicDb()
    .from("redirects")
    .select("to_path")
    .eq("from_path", path)
    .maybeSingle();
  if (data) permanentRedirect(data.to_path);
  notFound();
}
