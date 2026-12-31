import { STOCK } from "@/lib/utils";

const tone = { in_stock: "border-emerald-500/40 text-emerald-300", out_of_stock: "border-racing/50 text-racing", on_order: "border-white/30 text-white/70" };

export default function StockBadge({ status, listing }) {
  if (listing === "catalogue") return <span className={`border px-2 py-0.5 text-right text-xs ${tone.on_order}`}>Confirm availability</span>;
  return <span className={`whitespace-nowrap border px-2 py-0.5 text-xs ${tone[status]}`}>{STOCK[status]}</span>;
}
