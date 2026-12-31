import Link from "next/link";
import { notFound } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import BulkUploader from "@/components/admin/BulkUploader";
import ImageManager from "@/components/admin/ImageManager";
import ActionButton from "@/components/admin/ActionButton";
import { deleteProduct, setArchived } from "@/app/admin/actions/products";
import { requireRole } from "@/lib/auth";

export default async function EditProduct({ params }) {
  const { id } = await params;
  const { db, role } = await requireRole();
  const [{ data: p }, { data: brands }, { data: categories }] = await Promise.all([
    db.from("products").select("*,product_categories(category_id),product_compatibility(*),product_specifications(*),product_images(*),product_sources(*)").eq("id", id).maybeSingle(),
    db.from("brands").select("id,name").order("name"), db.from("categories").select("id,name").order("name")]);
  if (!p) notFound();
  const images = [...p.product_images].sort((a, b) => a.position - b.position);
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="title">{p.name}</h1>
        <div className="flex gap-2">
          {p.is_published && !p.archived_at && <Link href={`/products/${p.slug}`} className="btn btn-dark">View</Link>}
          <ActionButton action={setArchived.bind(null, p.id, !p.archived_at)}>{p.archived_at ? "Restore" : "Archive"}</ActionButton>
          {role !== "editor" && <ActionButton className="btn btn-red" confirm="Permanently delete this product and its photos?" action={deleteProduct.bind(null, p.id)}>Delete</ActionButton>}
        </div>
      </div>
      <section className="space-y-4"><h2 className="text-2xl font-bold">Photos</h2><BulkUploader target="product" productId={p.id} name={p.name} /><ImageManager images={images} /></section>
      {p.product_sources.length > 0 && (
        <section className="glass max-w-3xl space-y-1 p-4 text-sm"><h2 className="text-xl font-bold">Source</h2>
          {p.product_sources.map((x) => (
            <p key={x.id} className="break-all text-white/70">{x.source_name}, imported {new Date(x.imported_at).toLocaleDateString("en-US")}. Permission: {x.license || "not recorded"}.{x.source_id ? ` ID ${x.source_id}.` : ""} {x.source_url && <a className="text-racing" href={x.source_url} target="_blank" rel="noopener noreferrer">Open source</a>}</p>
          ))}
        </section>
      )}
      <ProductForm key={p.updated_at} product={p} brands={brands || []} categories={categories || []} />
    </div>
  );
}
