import Link from "next/link";
import ActionForm from "@/components/admin/ActionForm";
import ActionButton from "@/components/admin/ActionButton";
import { importVehicles, addVehicle, deleteVehicle } from "@/app/admin/actions/catalogue";
import { requireRole } from "@/lib/auth";

export default async function Vehicles({ searchParams }) {
  const { q = "", page = "1" } = await searchParams;
  const { db } = await requireRole();
  const from = (Math.max(1, Number(page) || 1) - 1) * 50;
  let query = db.from("vehicles").select("*", { count: "exact" });
  const term = q.replace(/[^\p{L}\p{N} -]/gu, "").trim();
  if (term) query = query.or(`make.ilike.%${term}%,model.ilike.%${term}%`);
  const { data, count, error } = await query.order("make").order("model").order("year").range(from, from + 49);
  if (error && error.code !== "PGRST103") throw error;
  const input = (name, label, extra) => <label className="block"><span className="label">{label}</span><input name={name} className="input" {...extra} /></label>;
  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="title">Vehicles</h1>
      <section>
        <h2 className="title !text-2xl">Import from NHTSA</h2>
        <p className="mb-3 text-sm text-white/60">Free US government list of motorcycle makes, models and years. It covers vehicles registered for the US market and does not say which parts fit them.</p>
        <ActionForm action={importVehicles} submit="Import vehicles" className="space-y-3">
          {input("make", "Make, e.g. Yamaha", { required: true })}
          <div className="grid grid-cols-2 gap-3">{input("from", "From year", { type: "number", required: true })}{input("to", "To year", { type: "number" })}</div>
        </ActionForm>
      </section>
      <details className="glass p-3">
        <summary className="cursor-pointer font-semibold">Add one vehicle by hand</summary>
        <ActionForm action={addVehicle} submit="Add vehicle" className="mt-3 space-y-3">
          {input("make", "Make", { required: true })}{input("model", "Model", { required: true })}{input("year", "Year", { type: "number", required: true })}
          {input("engine", "Engine (optional)")}{input("variant", "Variant (optional)")}
        </ActionForm>
      </details>
      <section>
        <form className="mb-3 flex gap-2"><input name="q" defaultValue={q} placeholder="Search make or model" aria-label="Search" className="input" /><button className="btn btn-dark">Search</button></form>
        <p className="text-sm text-white/55">{count || 0} vehicle(s)</p>
        <ul className="divide-y divide-white/10">
          {(data || []).map((v) => (
            <li key={v.id} className="flex items-center justify-between gap-3 py-2 text-sm">
              <span>{[v.make, v.model, v.year, v.engine, v.variant].filter(Boolean).join(" ")} <span className="text-xs text-white/40">{v.source}</span></span>
              <ActionButton action={deleteVehicle.bind(null, v.id)}>Delete</ActionButton>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex gap-3">
          {from > 0 && <Link className="btn btn-dark" href={`?${new URLSearchParams({ q, page: String(from / 50) })}`}>Previous</Link>}
          {count > from + 50 && <Link className="btn btn-dark" href={`?${new URLSearchParams({ q, page: String(from / 50 + 2) })}`}>Next</Link>}
        </div>
      </section>
    </div>
  );
}
