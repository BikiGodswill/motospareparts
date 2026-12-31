"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { bulkProducts } from "@/app/admin/actions/catalogue";

const ACTIONS = [["publish", "Publish"], ["unpublish", "Unpublish"], ["inventory", "Move to inventory (in stock)"], ["catalogue", "Make catalogue only"], ["category", "Set category"], ["brand", "Set brand"], ["delete", "Delete"]];

export default function CatalogueTable({ products, total, filter, brands, categories, canDelete }) {
  const router = useRouter();
  const [chosen, setChosen] = useState([]);
  const [all, setAll] = useState(false);
  const [action, setAction] = useState("publish");
  const [value, setValue] = useState("");
  const [pending, start] = useTransition();
  const options = action === "category" ? categories : action === "brand" ? brands : null;
  const count = all ? total : chosen.length;

  function run() {
    if (!count) return toast.error("Select at least one product");
    if (["delete", "publish", "inventory"].includes(action) && !window.confirm(`Apply "${action}" to ${count} product(s)?`)) return;
    start(async () => {
      const result = await bulkProducts({ action, value, ids: all ? null : chosen, filter: all ? filter : null });
      (result.ok ? toast.success : toast.error)(result.message);
      if (result.ok) { setChosen([]); setAll(false); router.refresh(); }
    });
  }
  const toggle = (id) => setChosen((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  if (!products.length) return <p className="text-white/50">No products match. Use Catalogue import to add some.</p>;
  return (
    <>
      <div className="glass mb-3 flex flex-wrap items-center gap-2 p-3 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" checked={!all && chosen.length === products.length} disabled={all} onChange={(e) => setChosen(e.target.checked ? products.map((p) => p.id) : [])} /> This page</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> All {total} matching</label>
        <select aria-label="Bulk action" className="input !w-56" value={action} onChange={(e) => { setAction(e.target.value); setValue(""); }}>
          {ACTIONS.filter(([v]) => v !== "delete" || canDelete).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        {options && <select aria-label="Value" className="input !w-48" value={value} onChange={(e) => setValue(e.target.value)}><option value="">Choose…</option>{options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select>}
        <button type="button" className="btn btn-red" disabled={pending} onClick={run}>{pending ? "Working..." : `Apply (${count})`}</button>
      </div>
      <ul className="divide-y divide-white/10">
        {products.map((p) => (
          <li key={p.id} className="flex items-center gap-3 py-3">
            <input type="checkbox" aria-label={`Select ${p.name}`} checked={all || chosen.includes(p.id)} disabled={all} onChange={() => toggle(p.id)} />
            <div className="min-w-0 flex-1">
              <Link href={`/admin/products/${p.id}`} className="hover:text-racing">{p.name}</Link>
              <p className="text-xs text-white/45">{[p.brands?.name, p.part_number].filter(Boolean).join(" · ")}</p>
            </div>
            <p className="text-right text-xs text-white/55">{p.listing === "catalogue" ? "Catalogue only" : "Inventory"}<br />{p.is_published ? "Published" : "Draft"}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
