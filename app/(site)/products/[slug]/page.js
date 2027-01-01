import Link from "next/link";
import QuoteButton from "@/components/quote/QuoteButton";
import { getProduct, getSettings, missing } from "@/lib/data";
import { formatPrice, siteUrl, STOCK } from "@/lib/utils";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    const p = await getProduct(slug);
    if (!p) return {};
    return {
      title: p.seo_title || p.name,
      description: p.seo_description || p.description?.slice(0, 155) || `${p.name}. Request a quote.`,
      alternates: { canonical: siteUrl(`/products/${slug}`) },
    };
  } catch (error) {
    console.error("Product metadata failed", slug, error);
    return {};
  }
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  let p, s;
  try {
    [p, s] = await Promise.all([getProduct(slug), getSettings()]);
  } catch (error) {
    console.error("Product page failed", slug, error);
    return (
      <div className="wrap py-32">
        <h1 className="title">This product could not be loaded</h1>
        <p className="mt-4 break-words text-sm text-white/70">Error: {error.message}</p>
        <Link href="/products" className="btn btn-dark mt-6">Back to products</Link>
      </div>
    );
  }
  if (!p) await missing(`/products/${slug}`); // old address or not found

  const images = [...(p.product_images || [])].sort((a, b) => a.position - b.position);
  const currency = p.currency || s.currency;
  const details = [
    ["Brand", p.brands?.name],
    ["Part number", p.part_number],
    ["OEM / OE number", p.oem_number],
    ["SKU", p.sku],
    ["Category", (p.product_categories || []).map((c) => c.categories?.name).filter(Boolean).join(", ")],
    ["Availability", p.listing === "catalogue" ? "Contact us to confirm availability" : STOCK[p.stock_status]],
    ...[...(p.product_specifications || [])].sort((a, b) => a.sort_order - b.sort_order).map((x) => [x.label, x.value]),
  ].filter(([, value]) => value);

  return (
    <div className="wrap pb-16 pt-28">
      <Link href="/products" className="text-sm text-racing">Back to products</Link>
      <div className="mt-4 grid gap-8 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-3">
          {images.length ? images.map((image) => (
            // plain images while the product page is being fixed
            <img key={image.url} src={image.url} alt={image.alt || p.name} className="h-auto w-full rounded" />
          )) : <p className="gradient-border p-12 text-center text-white/40">No photo yet</p>}
        </div>
        <div>
          <h1 className="title break-words">{p.name}</h1>
          <p className="my-4 font-display text-3xl font-bold">{formatPrice(p.effective_price, currency)}</p>
          {p.tags?.includes("estimated-price") && <p className="-mt-3 mb-4 text-sm text-white/55">Estimated price. We confirm the final price in your quote.</p>}
          <QuoteButton product={{ id: p.id, name: p.name, price: p.effective_price, currency, image: images[0]?.url }} className="btn btn-red w-full sm:w-auto" />
          <dl className="mt-6 divide-y divide-white/10 border-y border-white/10">
            {details.map(([label, value], i) => (
              <div key={i} className="flex justify-between gap-4 py-2 text-sm"><dt className="text-white/50">{label}</dt><dd className="break-words text-right">{value}</dd></div>
            ))}
          </dl>
          {(p.product_compatibility || []).length > 0 && (
            <>
              <h2 className="mt-6 text-xl font-bold">Vehicle compatibility</h2>
              <ul className="mt-2 text-sm text-white/75">
                {p.product_compatibility.map((v, i) => <li key={i}>{[v.make, v.model, v.year_from, v.year_to].filter(Boolean).join(" ")}</li>)}
              </ul>
            </>
          )}
          {p.description && <p className="mt-6 whitespace-pre-line break-words text-white/75">{p.description}</p>}
        </div>
      </div>
    </div>
  );
}
