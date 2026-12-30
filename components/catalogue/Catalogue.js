import { Suspense } from "react";
import FilterForm from "./FilterForm";
import MobileFilters from "./MobileFilters";
import Pagination from "./Pagination";
import ProductGrid from "../product/ProductGrid";
import { searchProducts, listCategories, listBrands, filterOptions, getSettings, PAGE_SIZE } from "@/lib/data";

// fixed: filters locked by the route (e.g. the category page)
export default async function Catalogue({ params, path, fixed = {} }) {
  const filters = { ...params, ...fixed };
  const [{ products, total }, categories, brands, vehicles, s] = await Promise.all([
    searchProducts(filters, { page: params.page, sort: params.sort }), listCategories(), listBrands(), filterOptions(), getSettings()]);
  const options = { categories: fixed.category ? [] : categories, brands: fixed.brand ? [] : brands, ...vehicles };
  return (
    <div className="wrap grid gap-6 py-10 lg:grid-cols-[17rem_1fr]">
      <Suspense>
        <aside className="glass hidden self-start p-4 lg:block" aria-label="Filters"><FilterForm options={options} /></aside>
        <MobileFilters options={options} />
      </Suspense>
      <div className="lg:col-start-2 lg:row-start-1">
        <p className="mb-4 text-sm text-white/55" role="status">{total} {total === 1 ? "product" : "products"}</p>
        <ProductGrid products={products} currency={s.currency} empty="No products match these filters." />
        <Pagination path={path} params={params} total={total} size={PAGE_SIZE} />
      </div>
    </div>
  );
}
