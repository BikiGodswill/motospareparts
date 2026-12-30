import Link from "next/link";
import ActionButton from "@/components/admin/ActionButton";
import { setArchived } from "@/app/admin/actions/products";
import { requireRole } from "@/lib/auth";
import { formatPrice } from "@/lib/utils";

export default async function AdminProducts({ searchParams }) {
  const { q = "", view = "active", page = "1" } = await searchParams;
  const { db } = await requireRole();
  const from = (Math.max(1, Number(page) || 1) - 1) * 25;
  let query = db.from("products").select("id,name,sku,effective_price,currency,is_published,is_featured,archived_at", { count: "exact" });
  query = view === "archived" ? query.not("archived_at", "is", null) : query.is("archived_at", null);
  if (q) query = query.ilike("search_text", `%${q.toLowerCase().replace(/[%_\\]/g, "")}%`);
  const [{ data, count, error }, { data: s }] = await Promise.all([query.order("created_at", { ascending: false }).range(from, from + 24), db.from("site_settings").select("currency").single()]);
  if (error) throw error;
  const link = (n) => `?${new URLSearchParams({ q, view, page: String(n) })}`;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="title">Products</h1><Link href="/admin/products/new" className="btn btn-red">New product</Link></div>
      <form className="my-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Search" aria-label="Search" className="input !w-64" />
        <select name="view" defaultValue={view} aria-label="View" className="input !w-40"><option value="active">Active</option><option value="archived">Archived</option></select>
        <button className="btn btn-dark">Filter</button>
      </form>
      {!data.length && <p className="text-white/50">No products found.</p>}
      <ul className="divide-y divide-white/10">
        {data.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <Link href={`/admin/products/${p.id}`} className="hover:text-racing">{p.name} <span className="text-xs text-white/45">{p.sku}</span></Link>
            <div className="flex items-center gap-3 text-sm">
              <span>{formatPrice(p.effective_price, p.currency || s?.currency)}</span>
              <span className="text-white/50">{p.is_published ? "Published" : "Draft"}{p.is_featured ? ", featured" : ""}</span>
              <ActionButton action={setArchived.bind(null, p.id, !p.archived_at)}>{p.archived_at ? "Restore" : "Archive"}</ActionButton>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex gap-3">{from > 0 && <Link className="btn btn-dark" href={link(from / 25)}>Previous</Link>}{count > from + 25 && <Link className="btn btn-dark" href={link(from / 25 + 2)}>Next</Link>}</div>
    </div>
  );
}
