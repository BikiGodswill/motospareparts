import { publicDb } from "@/lib/supabase/public";
import { siteUrl } from "@/lib/utils";

export const revalidate = 3600;

// the API returns at most 1000 rows at a time; a sitemap may hold 50,000 addresses
async function allProducts(db) {
  const data = [];
  for (let from = 0; from < 45000; from += 1000) {
    const page = await db.from("products").select("slug,updated_at,product_images(url)").eq("is_published", true).is("archived_at", null).order("id").range(from, from + 999);
    data.push(...(page.data || []));
    if ((page.data || []).length < 1000) break;
  }
  return { data };
}

export default async function sitemap() {
  const db = publicDb();
  const [products, categories, brands, posts] = await Promise.all([
    allProducts(db),
    db.from("categories").select("slug,updated_at"),
    db.from("brands").select("slug,updated_at"),
    db.from("blog_posts").select("slug,updated_at").eq("is_published", true),
  ]);
  const map = (result, base) =>
    (result.data || []).map((r) => ({
      url: siteUrl(`${base}/${r.slug}`),
      lastModified: r.updated_at,
      ...(r.product_images?.length && {
        images: r.product_images.map((i) => i.url),
      }),
    }));
  const fixed = [
    "/",
    "/products",
    "/categories",
    "/brands",
    "/gallery",
    "/about",
    "/contact",
    "/blog",
    "/faq",
    "/privacy-policy",
    "/terms",
  ];
  return [
    ...fixed.map((p) => ({ url: siteUrl(p) })),
    ...map(products, "/products"),
    ...map(categories, "/categories"),
    ...map(brands, "/brands"),
    ...map(posts, "/blog"),
  ];
}
