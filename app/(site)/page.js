import Link from "next/link";
import Hero from "@/components/home/Hero";
import CategoryCircles from "@/components/home/CategoryCircles";
import CategoryShowcase from "@/components/home/CategoryShowcase";
import PromoTiles from "@/components/home/PromoTiles";
import TopPicks from "@/components/home/TopPicks";
import ProductGrid from "@/components/product/ProductGrid";
import QuoteButton from "@/components/quote/QuoteButton";
import { categoryCovers } from "@/lib/covers";
import { featuredProducts, getSettings, listCategories } from "@/lib/data";
import { pageMeta } from "@/lib/seo";

export const generateMetadata = () => pageMeta("/");

const Heading = ({ title, href, link }) => (
  <div className="mb-5 flex items-end justify-between gap-4">
    <h2 className="text-3xl font-bold sm:text-4xl">{title}</h2>
    {href && <Link href={href} className="shrink-0 text-sm font-semibold text-racing">{link}</Link>}
  </div>
);

export default async function Home() {
  const [s, products, categories] = await Promise.all([getSettings(), featuredProducts(15), listCategories()]);
  const covers = await categoryCovers(categories);
  const featured = products.slice(0, 4);
  const picks = products.slice(4, 12);
  const promos = products.slice(12, 15);

  return (
    <>
      <Hero image={s.hero_image_url} location={s.location} logo={s.logo_url} part={products[0]} />
      {covers.length > 0 && (
        <section className="wrap py-8">
          <Heading title="Categories" href="/categories" link="View all" />
          <CategoryCircles covers={covers} />
        </section>
      )}
      {picks.length > 0 && (
        <section className="wrap py-8">
          <Heading title="Top picks" href="/products" link="All products" />
          <TopPicks products={picks} currency={s.currency} />
        </section>
      )}
      {promos.length > 0 && (
        <section className="wrap py-4"><PromoTiles products={promos} /></section>
      )}
      <section className="wrap py-10">
        <Heading title="Featured parts" href="/products" link="All products" />
        <ProductGrid products={featured} currency={s.currency} big />
      </section>
      {covers.length > 0 && (
        <section className="wrap py-10">
          <Heading title="Shop by category" />
          <CategoryShowcase covers={covers} currency={s.currency} />
        </section>
      )}
      <section className="wrap py-6">
        <ul className="grid gap-3 sm:grid-cols-3">
          {[
            ["Request a quote", "Tap Get Quote on any part."],
            ["Prices confirmed", "Estimated prices are confirmed in your quote."],
            ["Where we are", s.location],
          ].map(([title, text]) => (
            <li key={title} className="glass p-4">
              <p className="font-display font-semibold uppercase text-racing">{title}</p>
              <p className="text-sm text-white/65">{text}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="wrap py-10">
        <div className="gradient-border flex flex-col items-start justify-between gap-4 p-8 md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl font-bold">Looking for a specific part?</h2>
            <p className="text-white/65">Send us the details and our team will get back to you.</p>
          </div>
          <QuoteButton />
        </div>
      </section>
    </>
  );
}
