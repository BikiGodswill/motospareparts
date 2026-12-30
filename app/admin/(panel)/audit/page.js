import { requireRole, MANAGERS } from "@/lib/auth";

export default async function Audit() {
  const { db } = await requireRole(MANAGERS);
  const { data, error } = await db.from("audit_logs").select("*").order("id", { ascending: false }).limit(200);
  if (error) throw error;
  return (
    <div>
      <h1 className="title mb-4">Audit log</h1>
      {!data.length && <p className="text-white/50">No activity yet.</p>}
      <ul className="divide-y divide-white/10 text-sm">{data.map((l) => <li key={l.id} className="py-2">{l.created_at.slice(0, 19).replace("T", " ")} UTC: {l.action} {l.table_name} <span className="text-white/40">{l.record_id} by {l.actor}</span></li>)}</ul>
    </div>
  );
}
