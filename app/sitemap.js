import { publicDb } from "@/lib/supabase/public";
import { siteUrl } from "@/lib/utils";

export const revalidate = 3600;

export default async function sitemap() {
  const db = publicDb();
  const [products, categories, brands, posts] = await Promise.all([
    db
      .from("products")
      .select("slug,updated_at,product_images(url)")
      .eq("is_published", true)
      .is("archived_at", null)
      .limit(5000),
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
