import Link from "next/link";
import JsonLd from "./JsonLd";
import { breadcrumbSchema } from "@/lib/seo";

export default function Breadcrumbs({ items }) {
  const all = [["Home", "/"], ...items];
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-white/50">
      <JsonLd data={breadcrumbSchema(all)} />
      <ol className="flex flex-wrap gap-2">
        {all.map(([name, href], i) => (
          <li key={href} className="flex gap-2">
            {i < all.length - 1 ? <><Link href={href} className="hover:text-racing">{name}</Link><span aria-hidden>/</span></> : <span aria-current="page">{name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
