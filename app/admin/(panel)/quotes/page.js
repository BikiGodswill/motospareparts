import Link from "next/link";
import StatusBadge from "@/components/admin/StatusBadge";
import { requireRole, MANAGERS } from "@/lib/auth";
import { QUOTE_STATUS } from "@/lib/utils";

export default async function Quotes({ searchParams }) {
  const params = await searchParams;
  const { q = "", status = "", from = "", to = "", view = "active", email = "" } = params;
  const page = Math.max(1, Number(params.page) || 1);
  const { db } = await requireRole(MANAGERS);
  let query = db.from("quote_requests").select("*", { count: "exact" });
  query = view === "archived" ? query.not("archived_at", "is", null) : query.is("archived_at", null);
  const term = q.replace(/[,()%_*\\"']/g, " ").trim();
  if (term) query = query.or(["customer_name", "customer_email", "customer_phone", "product_name_snapshot"].map((c) => `${c}.ilike.%${term}%`).join(","));
  if (QUOTE_STATUS[status]) query = query.eq("status", status);
  if (email === "failed") query = query.eq("email_status", "failed");
  if (/^\d{4}-\d{2}-\d{2}$/.test(from)) query = query.gte("created_at", from);
  if (/^\d{4}-\d{2}-\d{2}$/.test(to)) query = query.lte("created_at", `${to}T23:59:59Z`);
  const { data, count, error } = await query.order("created_at", { ascending: false }).range((page - 1) * 25, page * 25 - 1);
  if (error) throw error;
  const link = (n) => `?${new URLSearchParams({ ...params, page: String(n) })}`;

  return (
    <div>
      <h1 className="title">Quote requests</h1>
      <form className="my-4 flex flex-wrap items-end gap-2">
        <input name="q" defaultValue={q} placeholder="Name, email, phone, product" aria-label="Search" className="input !w-64" />
        <select name="status" defaultValue={status} aria-label="Status" className="input !w-40"><option value="">All statuses</option>{Object.entries(QUOTE_STATUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        <label><span className="label">From</span><input type="date" name="from" defaultValue={from} className="input" /></label>
        <label><span className="label">To</span><input type="date" name="to" defaultValue={to} className="input" /></label>
        <select name="view" defaultValue={view} aria-label="View" className="input !w-36"><option value="active">Active</option><option value="archived">Archived</option></select>
        <button className="btn btn-dark">Filter</button>
      </form>
      {!data.length && <p className="text-white/50">No quote requests match.</p>}
      <ul className="divide-y divide-white/10">
        {data.map((r) => (
          <li key={r.id}>
            <Link href={`/admin/quotes/${r.id}`} className="flex flex-wrap items-center justify-between gap-2 py-3 hover:text-racing">
              <span>{r.customer_name} <span className="text-sm text-white/50">{r.product_name_snapshot || "General enquiry"}</span></span>
              <span className="flex items-center gap-2 text-xs">{r.email_status === "failed" && <span className="text-racing">Email failed</span>}{r.created_at.slice(0, 10)}<StatusBadge status={r.status} /></span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex gap-3">{page > 1 && <Link className="btn btn-dark" href={link(page - 1)}>Previous</Link>}{count > page * 25 && <Link className="btn btn-dark" href={link(page + 1)}>Next</Link>}</div>
    </div>
  );
}
