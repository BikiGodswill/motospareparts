import { publicDb } from "./supabase/public";
import { getSettings } from "./data";
import { siteUrl, formatPrice, LOGO } from "./utils";

export async function pageMeta(path, { title, description, image, type = "website" } = {}) {
  const [settings, { data: override }] = await Promise.all([getSettings(), publicDb().from("seo_settings").select("title,description").eq("path", path).maybeSingle()]);
  const t = override?.title || title || settings.seo_title || `${settings.business_name} | ${settings.category_label}`;
  const d = override?.description || description || settings.seo_description || `Motorcycle and automotive spare parts and accessories. ${settings.business_name}, ${settings.location}.`;
  const images = [image || settings.hero_image_url || siteUrl(LOGO)];
  return {
    title: t, description: d, alternates: { canonical: siteUrl(path) },
    openGraph: { title: t, description: d, url: siteUrl(path), siteName: settings.business_name, type, images },
    twitter: { card: images.length ? "summary_large_image" : "summary", title: t, description: d, images },
  };
}

export function businessSchema(s) {
  const match = s.location.match(/^(.*),\s*([A-Z]{2})\s+(\d{5}),\s*USA$/);
  return {
    "@context": "https://schema.org", "@type": "AutoPartsStore", "@id": siteUrl("/#business"),
    name: s.business_name, url: siteUrl(), email: s.email, telephone: s.whatsapp || undefined, logo: s.logo_url || siteUrl(LOGO),
    address: match ? { "@type": "PostalAddress", addressLocality: match[1], addressRegion: match[2], postalCode: match[3], addressCountry: "US" } : s.location,
    sameAs: [s.facebook_url, s.instagram_url, s.youtube_url].filter(Boolean),
  };
}

export const websiteSchema = (s) => ({
  "@context": "https://schema.org", "@type": "WebSite", name: s.business_name, url: siteUrl(),
  potentialAction: { "@type": "SearchAction", target: siteUrl("/search?q={search_term_string}"), "query-input": "required name=search_term_string" },
});

export const breadcrumbSchema = (items) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: siteUrl(path) })),
});

export function productSchema(p, currency) {
  return {
    "@context": "https://schema.org", "@type": "Product", name: p.name, sku: p.sku || undefined, mpn: p.part_number || undefined,
    description: p.seo_description || p.description || undefined, image: p.product_images.map((i) => i.url),
    brand: p.brands ? { "@type": "Brand", name: p.brands.name } : undefined,
    offers: p.effective_price === null || p.listing === "catalogue" ? undefined : {
      "@type": "Offer", url: siteUrl(`/products/${p.slug}`), price: p.effective_price, priceCurrency: p.currency || currency,
      availability: `https://schema.org/${{ in_stock: "InStock", out_of_stock: "OutOfStock", on_order: "BackOrder" }[p.stock_status]}`,
      itemCondition: p.condition ? `https://schema.org/${{ new: "NewCondition", used: "UsedCondition", refurbished: "RefurbishedCondition" }[p.condition]}` : undefined,
    },
    additionalProperty: p.effective_price === null ? undefined : [{ "@type": "PropertyValue", name: "Price", value: formatPrice(p.effective_price, p.currency || currency) }],
  };
}
