import Link from "next/link";
import Bars from "@/components/admin/Bars";
import StatusBadge from "@/components/admin/StatusBadge";
import { requireRole } from "@/lib/auth";
import { QUOTE_STATUS } from "@/lib/utils";

export default async function Dashboard({ searchParams }) {
  const { db, role } = await requireRole();
  const { error } = await searchParams;
  const manager = role !== "editor";
  const count = async (table, filter = (q) => q) => (await filter(db.from(table).select("*", { count: "exact", head: true }))).count ?? 0;
  const since = new Date(Date.now() - 13 * 864e5).toISOString().slice(0, 10);

  const cards = await Promise.all([
    ["Total Products", count("products")],
    ["Published Products", count("products", (q) => q.eq("is_published", true).is("archived_at", null))],
    ["Out of Stock", count("products", (q) => q.eq("listing", "inventory").eq("stock_status", "out_of_stock").is("archived_at", null))],
    ["Catalogue Only", count("products", (q) => q.eq("listing", "catalogue").is("archived_at", null))],
    ...(manager ? [["Quote Requests", count("quote_requests")], ["New Quotes", count("quote_requests", (q) => q.eq("status", "new"))]] : []),
    ["Gallery Images", count("gallery_images")], ["Categories", count("categories")], ["Brands", count("brands")],
  ].map(async ([label, value]) => [label, await value]));

  const [{ data: products }, { data: quotes }, { data: trend }, statuses, failed] = await Promise.all([
    db.from("products").select("id,name,is_published").order("created_at", { ascending: false }).limit(5),
    db.from("quote_requests").select("id,customer_name,product_name_snapshot,status").order("created_at", { ascending: false }).limit(5),
    db.from("quote_requests").select("created_at").gte("created_at", since).limit(5000),
    Promise.all(Object.entries(QUOTE_STATUS).map(async ([key, label]) => [label, await count("quote_requests", (q) => q.eq("status", key))])),
    count("quote_requests", (q) => q.eq("email_status", "failed")),
  ]);
  const days = Array.from({ length: 14 }, (_, i) => new Date(Date.now() - (13 - i) * 864e5).toISOString().slice(0, 10));
  const perDay = days.map((d) => [d.slice(5), (trend || []).filter((q) => q.created_at.startsWith(d)).length]);

  return (
    <div className="space-y-6">
      <h1 className="title">Dashboard</h1>
      {error === "forbidden" && <p role="alert" className="text-racing">Your role does not permit that page.</p>}
      {manager && failed > 0 && <p role="alert" className="border border-racing p-3">{failed} quote notification(s) failed. <Link href="/admin/quotes?email=failed" className="underline">Review and resend</Link></p>}
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">{cards.map(([label, value]) => <li key={label} className="gradient-border p-4"><p className="label">{label}</p><p className="font-display text-4xl font-bold">{value}</p></li>)}</ul>
      {manager && <div className="grid gap-4 lg:grid-cols-2"><Bars title="Quotes, last 14 days" data={perDay} /><Bars title="Quotes by status" data={statuses} /></div>}
      <div className="grid gap-4 lg:grid-cols-2">
        {manager && <section className="glass p-4"><h2 className="mb-2 text-xl font-bold">Recent quotes</h2>
          {quotes?.length ? quotes.map((q) => <Link key={q.id} href={`/admin/quotes/${q.id}`} className="flex justify-between gap-2 border-b border-white/10 py-2 text-sm"><span>{q.customer_name}: {q.product_name_snapshot || "General enquiry"}</span><StatusBadge status={q.status} /></Link>) : <p className="text-white/50">No quotes yet.</p>}</section>}
        <section className="glass p-4"><h2 className="mb-2 text-xl font-bold">Recent products</h2>
          {products?.length ? products.map((p) => <Link key={p.id} href={`/admin/products/${p.id}`} className="flex justify-between border-b border-white/10 py-2 text-sm"><span>{p.name}</span><span className="text-white/50">{p.is_published ? "Published" : "Draft"}</span></Link>) : <p className="text-white/50">No products yet.</p>}</section>
      </div>
    </div>
  );
}
