import { publicDb } from "@/lib/supabase/public";

// The most expensive published part with a photo, in a category or its subcategories.
export async function categoryCover(category, categories) {
  const ids = [category.id, ...categories.filter((c) => c.parent_id === category.id).map((c) => c.id)];
  const { data, error } = await publicDb()
    .from("products")
    .select("name,slug,effective_price,currency,tags,product_images!inner(url,alt,position),product_categories!inner(category_id)")
    .eq("is_published", true)
    .is("archived_at", null)
    .in("product_categories.category_id", ids)
    .order("effective_price", { ascending: false, nullsFirst: false })
    .limit(1);
  if (error) console.error("Category cover failed", category.slug, error.message);
  const part = data?.[0];
  const image = [...(part?.product_images || [])].sort((a, b) => a.position - b.position)[0];
  return { category, part, image };
}

// One cover for each main category.
export const categoryCovers = (categories) =>
  Promise.all(categories.filter((c) => !c.parent_id).map((c) => categoryCover(c, categories)));
