import Image from "next/image";
import Link from "next/link";
import QuoteButton from "../quote/QuoteButton";
import StockBadge from "./StockBadge";
import Price from "./Price";

export default function ProductCard({ product: p, currency, big }) {
  const image = [...(p.product_images || [])].sort((a, b) => a.position - b.position)[0];
  const href = `/products/${p.slug}`;
  const category = p.product_categories?.[0]?.categories;
  return (
    <article className="gradient-border group flex h-full flex-col transition duration-300 hover:-translate-y-1 hover:shadow-glow">
      <Link href={href} className="relative block aspect-square overflow-hidden bg-gradient-to-br from-graphite to-ink" aria-label={p.name}>
        {image ? (
          <Image src={image.url} alt={image.alt || p.name} fill sizes={big ? "(min-width:768px) 50vw, 100vw" : "(min-width:1280px) 300px, (min-width:640px) 45vw, 100vw"}
            placeholder={image.blur_data_url ? "blur" : "empty"} blurDataURL={image.blur_data_url || undefined}
            className="object-cover transition duration-500 group-hover:scale-105" />
        ) : <span className="grid h-full place-items-center text-sm text-white/40">No photo yet</span>}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs uppercase tracking-wider text-white/50">{[p.brands?.name, category?.name].filter(Boolean).join(" / ")}</p>
        <h3 className="text-xl font-semibold leading-tight"><Link href={href} className="hover:text-racing">{p.name}</Link></h3>
        {(p.sku || p.part_number) && <p className="text-xs text-white/45">{p.sku ? `SKU ${p.sku}` : `Part ${p.part_number}`}</p>}
        <div className="mt-auto flex items-end justify-between gap-2"><Price product={p} currency={currency} /><StockBadge status={p.stock_status} listing={p.listing} /></div>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <QuoteButton className="btn btn-red !px-3" product={{ id: p.id, name: p.name, price: p.effective_price, currency: p.currency || currency, image: image?.url }} />
          <Link href={href} className="btn btn-dark !px-3 lg:opacity-70 lg:group-hover:opacity-100">View Details</Link>
        </div>
      </div>
    </article>
  );
}
