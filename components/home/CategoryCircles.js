import Image from "next/image";
import Link from "next/link";

// Swipeable row of round category shortcuts.
export default function CategoryCircles({ covers }) {
  return (
    <ul className="flex snap-x gap-4 overflow-x-auto pb-3">
      {covers.map(({ category, image }) => (
        <li key={category.id} className="w-24 shrink-0 snap-start sm:w-28">
          <Link href={`/categories/${category.slug}`} className="group flex flex-col items-center gap-2 text-center">
            <span className="relative block h-24 w-24 overflow-hidden rounded-full border-2 border-white/10 bg-graphite transition group-hover:border-racing sm:h-28 sm:w-28">
              {image && <Image src={image.url} alt="" fill sizes="112px" className="object-cover" />}
            </span>
            <span className="text-xs font-semibold leading-tight text-white/80">{category.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
