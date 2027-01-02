import Image from "next/image";
import Link from "next/link";

// Wide photo banners that link to a part.
export default function PromoTiles({ products }) {
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {products.map((p) => {
        const image = [...(p.product_images || [])].sort((a, b) => a.position - b.position)[0];
        return (
          <li key={p.id}>
            <Link href={`/products/${p.slug}`} className="group relative flex aspect-[16/10] flex-col justify-end overflow-hidden rounded bg-graphite p-4">
              {image && <Image src={image.url} alt="" fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition duration-500 group-hover:scale-105" />}
              <span className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
              <span className="relative font-display text-xl font-bold uppercase leading-tight">{p.name}</span>
              <span className="relative text-sm font-semibold text-racing">View part →</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
