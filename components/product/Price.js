import { formatPrice } from "@/lib/utils";

export default function Price({ product: p, currency, size = "text-2xl" }) {
  const code = p.currency || currency;
  return (
    <p className={`font-display font-bold ${size}`}>
      {formatPrice(p.effective_price, code)}
      {p.tags?.includes("estimated-price") && <span className="ml-1 text-xs font-normal text-white/50">estimated</span>}
      {p.sale_price !== null && p.price !== null && Number(p.sale_price) < Number(p.price) && (
        <s className="ml-2 text-sm font-normal text-white/40">{formatPrice(p.price, code)}</s>
      )}
    </p>
  );
}
