import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";

// Compact side-by-side cards: photo on the left, name and price on the right.
export default function TopPicks({ products, currency }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((p) => {
        const image = [...(p.product_images || [])].sort((a, b) => a.position - b.position)[0];
        return (
          <li key={p.id}>
            <Link href={`/products/${p.slug}`} className="gradient-border flex h-full overflow-hidden transition hover:shadow-glow">
              <span className="relative block min-h-32 w-32 shrink-0 bg-graphite">
                {image && <Image src={image.url} alt={image.alt || p.name} fill sizes="128px" className="object-cover" />}
              </span>
              <span className="flex min-w-0 flex-col justify-center gap-1 p-3">
                <span className="line-clamp-3 text-sm font-semibold">{p.name}</span>
                <span className="font-display text-lg font-bold text-racing">{formatPrice(p.effective_price, p.currency || currency)}</span>
                {p.tags?.includes("estimated-price") && <span className="text-xs text-white/50">estimated</span>}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
