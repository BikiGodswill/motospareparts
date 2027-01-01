import Image from "next/image";
import Link from "next/link";
import Reveal from "../Reveal";
import { publicDb } from "@/lib/supabase/public";
import { formatPrice } from "@/lib/utils";

// The most expensive published part with a photo, in a category or its subcategories.
async function topPart(ids) {
  const { data, error } = await publicDb()
    .from("products")
    .select("name,slug,effective_price,currency,tags,product_images!inner(url,alt,position),product_categories!inner(category_id)")
    .eq("is_published", true)
    .is("archived_at", null)
    .in("product_categories.category_id", ids)
    .order("effective_price", { ascending: false, nullsFirst: false })
    .limit(1);
  if (error) console.error("Category showcase failed", error.message);
  return data?.[0];
}

export default async function CategoryShowcase({ categories, currency }) {
  const main = categories.filter((c) => !c.parent_id);
  const parts = await Promise.all(
    main.map((c) => topPart([c.id, ...categories.filter((x) => x.parent_id === c.id).map((x) => x.id)])),
  );
  return (
    <ul className="grid gap-5 md:grid-cols-2">
      {main.map((category, i) => {
        const part = parts[i];
        const image = [...(part?.product_images || [])].sort((a, b) => a.position - b.position)[0];
        return (
          <li key={category.id}>
            <Reveal delay={(i % 2) * 0.08}>
              <article className="gradient-border group flex h-full flex-col overflow-hidden transition hover:shadow-glow">
                <Link href={part ? `/products/${part.slug}` : `/categories/${category.slug}`} aria-label={part?.name || category.name}
                  className="relative block aspect-[4/3] overflow-hidden bg-gradient-to-br from-graphite to-ink">
                  {image ? (
                    <Image src={image.url} alt={image.alt || part.name} fill sizes="(min-width:768px) 50vw, 100vw"
                      className="object-cover transition duration-500 group-hover:scale-105" />
                  ) : <span className="grid h-full place-items-center text-sm text-white/40">No parts yet</span>}
                </Link>
                <div className="flex flex-1 flex-col gap-1 p-5">
                  <h3 className="font-display text-2xl font-bold uppercase">{category.name}</h3>
                  {part && (
                    <>
                      <p className="text-white/70">{part.name}</p>
                      <p className="font-display text-2xl font-bold text-racing">
                        {formatPrice(part.effective_price, part.currency || currency)}
                        {part.tags?.includes("estimated-price") && <span className="ml-1 text-xs font-normal text-white/50">estimated</span>}
                      </p>
                    </>
                  )}
                  <Link href={`/categories/${category.slug}`} className="btn btn-dark mt-3">View all {category.name}</Link>
                </div>
              </article>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}
