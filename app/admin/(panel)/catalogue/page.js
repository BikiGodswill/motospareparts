import Link from "next/link";
import CatalogueTable from "@/components/admin/CatalogueTable";
import { matchingProducts } from "@/lib/admin/catalogueQuery";
import { requireRole } from "@/lib/auth";

const SIZE = 50;

export default async function Catalogue({ searchParams }) {
  const { q = "", source = "", status = "", listing = "catalogue", page = "1" } = await searchParams;
  const { db, role } = await requireRole();
  const filter = { q, source, status, listing };
  const from = (Math.max(1, Number(page) || 1) - 1) * SIZE;
  const [{ data, count, error }, { data: brands }, { data: categories }, { data: sources }] = await Promise.all([
    matchingProducts(db, filter, "id,name,part_number,listing,is_published,brands(name)", { count: "exact" }).order("created_at", { ascending: false }).range(from, from + SIZE - 1),
    db.from("brands").select("id,name").order("name"),
    db.from("categories").select("id,name").order("name"),
    db.from("product_sources").select("source_name").order("imported_at", { ascending: false }).limit(1000),
  ]);
  if (error && error.code !== "PGRST103") throw error;
  const names = [...new Set((sources || []).map((s) => s.source_name))];
  const link = (n) => `?${new URLSearchParams({ ...filter, page: String(n) })}`;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="title">Catalogue</h1>
        <Link href="/admin/catalogue/import" className="btn btn-red">Catalogue import</Link>
      </div>
      <form className="my-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Name, part or OE number, vehicle" aria-label="Search" className="input !w-72" />
        <select name="listing" defaultValue={listing} aria-label="Type" className="input !w-44"><option value="catalogue">Catalogue only</option><option value="inventory">In inventory</option><option value="all">All products</option></select>
        <select name="status" defaultValue={status} aria-label="Status" className="input !w-36"><option value="">Any status</option><option value="draft">Draft</option><option value="published">Published</option></select>
        <select name="source" defaultValue={source} aria-label="Source" className="input !w-44"><option value="">Any source</option>{names.map((n) => <option key={n}>{n}</option>)}</select>
        <button className="btn btn-dark">Filter</button>
      </form>
      <CatalogueTable key={JSON.stringify([filter, from])} products={data || []} total={count || 0} filter={filter} brands={brands || []} categories={categories || []} canDelete={role !== "editor"} />
      <div className="mt-4 flex gap-3">
        {from > 0 && <Link className="btn btn-dark" href={link(from / SIZE)}>Previous</Link>}
        {count > from + SIZE && <Link className="btn btn-dark" href={link(from / SIZE + 2)}>Next</Link>}
      </div>
    </div>
  );
}
