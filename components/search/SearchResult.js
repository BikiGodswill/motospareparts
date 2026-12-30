import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";

export default function SearchResult({ item, onSelect }) {
  return (
    <li>
      <Link href={`/products/${item.slug}`} onClick={onSelect} className="glass flex items-center gap-3 p-2 hover:border-racing">
        {item.image ? <Image src={item.image} alt="" width={56} height={56} className="h-14 w-14 object-contain" /> : <span className="h-14 w-14 bg-graphite" />}
        <span className="flex-1">{item.name}</span>
        <span className="font-display text-lg">{formatPrice(item.price, item.currency)}</span>
      </Link>
    </li>
  );
}
