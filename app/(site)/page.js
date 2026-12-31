import Link from "next/link";
import Hero from "@/components/home/Hero";
import TileGrid from "@/components/TileGrid";
import ProductGrid from "@/components/product/ProductGrid";
import QuoteButton from "@/components/quote/QuoteButton";
import { featuredProducts, getSettings, listCategories } from "@/lib/data";
import { pageMeta } from "@/lib/seo";

export const generateMetadata = () => pageMeta("/");

export default async function Home() {
  const [s, products, categories] = await Promise.all([
    getSettings(),
    featuredProducts(),
    listCategories(),
  ]);
  return (
    <>
      <Hero image={s.hero_image_url} location={s.location} logo={s.logo_url} />
      <section className="wrap py-16">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="title">Featured parts</h2>
          <Link href="/products" className="text-racing">
            All products
          </Link>
        </div>
        <ProductGrid products={products} currency={s.currency} />
      </section>
      {categories.length > 0 && (
        <section className="wrap py-10">
          <h2 className="title mb-6">Shop by category</h2>
          <TileGrid
            items={categories.filter((c) => !c.parent_id).slice(0, 8)}
            base="/categories"
            imageKey="image_url"
          />
        </section>
      )}
      <section className="wrap py-12">
        <div className="gradient-border flex flex-col items-start justify-between gap-4 bg-[radial-gradient(circle_at_right,rgba(193,18,31,.35),transparent_60%)] p-8 md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl font-bold">Looking for a specific part?</h2>
            <p className="text-white/65">
              Send us the details and our team will get back to you.
            </p>
          </div>
          <QuoteButton />
        </div>
      </section>
    </>
  );
}
