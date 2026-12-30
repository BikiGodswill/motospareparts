import ProductForm from "@/components/admin/ProductForm";
import { requireRole } from "@/lib/auth";

export default async function NewProduct({ searchParams }) {
  const { photos = "" } = await searchParams;
  const { db } = await requireRole();
  const [{ data: brands }, { data: categories }] = await Promise.all([
    db.from("brands").select("id,name").order("name"),
    db.from("categories").select("id,name").order("name"),
  ]);
  return (
    <div>
      <h1 className="title mb-4">New product</h1>
      <ProductForm
        brands={brands || []}
        categories={categories || []}
        photos={photos}
      />
    </div>
  );
}
