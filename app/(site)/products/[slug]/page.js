import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import RichText from "@/components/RichText";
import ImageViewer from "@/components/product/ImageViewer";
import Details from "@/components/product/Details";
import Price from "@/components/product/Price";
import StockBadge from "@/components/product/StockBadge";
import ProductGrid from "@/components/product/ProductGrid";
import QuoteButton from "@/components/quote/QuoteButton";
import { getProduct, getSettings, missing, searchProducts } from "@/lib/data";
import { pageMeta, productSchema } from "@/lib/seo";
import { seoText } from "@/lib/catalogue/seoText";

const sorted = (list) => [...list].sort((a, b) => a.position - b.position);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return {};
  const auto = p.listing === "catalogue" || !p.description ? seoText(p) : null;
  return pageMeta(`/products/${slug}`, {
    title: p.seo_title || auto?.title || `${p.name}${p.brands ? ` | ${p.brands.name}` : ""}`,
    description: p.seo_description || auto?.description || p.description.replace(/[#*[\]]/g, "").slice(0, 155),
    image: sorted(p.product_images)[0]?.url,
  });
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) await missing(`/products/${slug}`);
  const s = await getSettings();
  const images = sorted(p.product_images);
  const category = p.product_categories[0]?.categories;
  const related = category ? (await searchProducts({ category: category.slug }, { size: 5 })).products.filter((r) => r.id !== p.id).slice(0, 4) : [];
  const quote = { id: p.id, name: p.name, price: p.effective_price, currency: p.currency || s.currency, image: images[0]?.url };

  return (
    <div className="wrap pt-24">
      <JsonLd data={productSchema({ ...p, product_images: images }, s.currency)} />
      <Breadcrumbs items={[["Products", "/products"], [p.name, `/products/${p.slug}`]]} />
      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <ImageViewer images={images} title={p.name} />
        <div>
          {p.brands && <p className="text-sm uppercase tracking-widest text-racing">{p.brands.name}</p>}
          <h1 className="title">{p.name}</h1>
          <div className="my-4 flex items-center gap-4"><Price product={p} currency={s.currency} size="text-4xl" /><StockBadge status={p.stock_status}  listing={p.listing} /></div>
          <QuoteButton product={quote} className="btn btn-red w-full shadow-glow sm:w-auto" />
          <Details product={p} />
        </div>
      </div>
      {p.description && <section className="mt-12 max-w-3xl"><h2 className="mb-3 text-3xl font-bold">Product Description</h2><RichText source={p.description} /></section>}
      {p.notes && <section className="mt-8 max-w-3xl"><h2 className="mb-3 text-2xl font-bold">Additional notes</h2><RichText source={p.notes} /></section>}
      {related.length > 0 && <section className="mt-16"><h2 className="mb-4 text-3xl font-bold">Related parts</h2><ProductGrid products={related} currency={s.currency} /></section>}
    </div>
  );
}
