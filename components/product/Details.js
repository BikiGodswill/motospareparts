import Link from "next/link";
import { CONDITION, STOCK } from "@/lib/utils";

const years = (v) => [...new Set([v.year_from, v.year_to].filter(Boolean))].join("–");

export default function Details({ product: p }) {
  const rows = [
    ["SKU", p.sku], ["Part number", p.part_number],
    ["OEM / OE number", p.oem_number], ["Manufacturer", p.manufacturer], ["Product type", p.product_type],
    ["Availability", p.listing === "catalogue" ? "Contact us to confirm availability" : STOCK[p.stock_status]],
    ["Category", p.product_categories.length ? p.product_categories.map(({ categories: c }) => <Link key={c.slug} href={`/categories/${c.slug}`} className="mr-2 text-racing">{c.name}</Link>) : null],
    ["Brand", p.brands && <Link href={`/brands/${p.brands.slug}`} className="text-racing">{p.brands.name}</Link>],
    ["Condition", CONDITION[p.condition]], ["Location", p.location],
    ...[...p.product_specifications].sort((a, b) => a.sort_order - b.sort_order).map((x) => [x.label, x.value]),
  ].filter(([, v]) => v);
  return (
    <>
      {rows.length > 0 && (
        <dl className="mt-6 divide-y divide-white/10 border-y border-white/10">
          {rows.map(([k, v], i) => <div key={`${k}${i}`} className="flex justify-between gap-4 py-2 text-sm"><dt className="text-white/50">{k}</dt><dd className="text-right">{v}</dd></div>)}
        </dl>
      )}
      {p.product_compatibility.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-2 text-xl font-bold">Vehicle compatibility</h2>
          <ul className="space-y-1 text-sm text-white/75">{p.product_compatibility.map((v, i) => <li key={i}>{[v.make, v.model, years(v), v.engine, v.variant].filter(Boolean).join(" ")}</li>)}</ul>
        </div>
      )}
      {p.tags.length > 0 && <ul className="mt-5 flex flex-wrap gap-2" aria-label="Tags">{p.tags.map((t) => <li key={t}><Link href={`/search?q=${encodeURIComponent(t)}`} className="glass px-3 py-1 text-xs">{t}</Link></li>)}</ul>}
    </>
  );
}
