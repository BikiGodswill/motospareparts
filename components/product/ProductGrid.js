import ProductCard from "./ProductCard";
import Reveal from "../Reveal";
import EmptyState from "../EmptyState";

export default function ProductGrid({ products, currency, big, empty = "No products to show yet." }) {
  if (!products.length) return <EmptyState title={empty} />;
  return (
    <ul className={big ? "grid gap-6 md:grid-cols-2" : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"}>
      {products.map((p, i) => <li key={p.id}><Reveal delay={(i % 4) * 0.07}><ProductCard product={p} currency={currency} big={big} /></Reveal></li>)}
    </ul>
  );
}
