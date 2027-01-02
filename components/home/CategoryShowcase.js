import Image from "next/image";
import Link from "next/link";
import Reveal from "../Reveal";
import { formatPrice } from "@/lib/utils";

// Large category cards. Each cover is the most expensive part in that category.
export default function CategoryShowcase({ covers, currency }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {covers.map(({ category, part, image }, i) => (
        <li key={category.id}>
          <Reveal delay={(i % 3) * 0.07} className="h-full">
            <article className="gradient-border group flex h-full flex-col overflow-hidden transition hover:shadow-glow">
              <Link href={`/categories/${category.slug}`} aria-label={`View all ${category.name}`}
                className="relative block aspect-square w-full overflow-hidden bg-gradient-to-br from-graphite to-ink">
                {image ? (
                  <Image src={image.url} alt={image.alt || part.name} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                    className="object-cover transition duration-500 group-hover:scale-105" />
                ) : <span className="grid h-full place-items-center text-sm text-white/40">No parts yet</span>}
              </Link>
              <div className="flex flex-1 flex-col gap-1 p-5">
                <h3 className="font-display text-2xl font-bold uppercase">{category.name}</h3>
                {part && (
                  <>
                    <Link href={`/products/${part.slug}`} className="text-white/70 hover:text-racing">{part.name}</Link>
                    <p className="font-display text-2xl font-bold text-racing">
                      {formatPrice(part.effective_price, part.currency || currency)}
                      {part.tags?.includes("estimated-price") && <span className="ml-1 text-xs font-normal text-white/50">estimated</span>}
                    </p>
                  </>
                )}
                <Link href={`/categories/${category.slug}`} className="btn btn-dark mt-auto">View all</Link>
              </div>
            </article>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
