"use client";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { CONDITION, STOCK } from "@/lib/utils";

export default function FilterForm({ options, onApplied }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  function apply(event) {
    event.preventDefault();
    const next = new URLSearchParams();
    for (const [k, v] of new FormData(event.currentTarget)) if (v) next.set(k, v);
    router.push(`${pathname}?${next}`);
    onApplied?.();
  }
  const select = (name, label, entries) => entries.length > 0 && (
    <label className="block"><span className="label">{label}</span>
      <select name={name} defaultValue={params.get(name) || ""} className="input">
        <option value="">Any</option>{entries.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </label>
  );
  const number = (name, label) => (
    <label className="block"><span className="label">{label}</span><input name={name} type="number" min="0" inputMode="numeric" defaultValue={params.get(name) || ""} className="input" /></label>
  );
  return (
    <form key={params.toString()} onSubmit={apply} className="space-y-3">
      <label className="block"><span className="label">Keyword</span><input name="q" defaultValue={params.get("q") || ""} className="input" /></label>
      {select("category", "Category", options.categories.map((c) => [c.slug, c.name]))}
      {select("brand", "Brand", options.brands.map((b) => [b.slug, b.name]))}
      {select("make", "Vehicle make", options.makes.map((m) => [m, m]))}
      {select("model", "Model", options.models.map((m) => [m, m]))}
      {number("year", "Year")}
      <div className="grid grid-cols-2 gap-2">{number("min", "Min price")}{number("max", "Max price")}</div>
      {select("stock", "Availability", [...Object.entries(STOCK), ["catalogue", "Catalogue (confirm availability)"]])}
      {select("condition", "Condition", Object.entries(CONDITION))}
      {select("sort", "Sort by", [["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"], ["name", "Name"]])}
      <button className="btn btn-red w-full">Apply filters</button>
      <button type="button" className="btn btn-dark w-full" onClick={() => { router.push(pathname); onApplied?.(); }}>Clear</button>
    </form>
  );
}
