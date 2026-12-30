import Image from "next/image";
import Link from "next/link";
import Reveal from "./Reveal";
import EmptyState from "./EmptyState";

export default function TileGrid({ items, base, imageKey, empty }) {
  if (!items.length) return <EmptyState title={empty} />;
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
      {items.map((item, i) => (
        <li key={item.id}>
          <Reveal delay={(i % 4) * 0.06}>
            <Link href={`${base}/${item.slug}`} className="gradient-border relative flex h-full min-h-36 flex-col justify-end overflow-hidden p-4 transition hover:shadow-glow">
              {item[imageKey] && <Image src={item[imageKey]} alt="" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-contain p-5 opacity-40" />}
              <span className="relative font-display text-xl font-semibold uppercase">{item.name}</span>
              {item.country && <span className="relative text-xs text-white/50">{item.country}</span>}
            </Link>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
