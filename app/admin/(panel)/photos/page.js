import BulkUploader from "@/components/admin/BulkUploader";
import PhotoLibrary from "@/components/admin/PhotoLibrary";
import { requireRole } from "@/lib/auth";

export default async function Photos() {
  const { db } = await requireRole();
  const [{ data: photos, error }, { data: products }] = await Promise.all([
    db.from("product_images").select("id,url,alt").is("product_id", null).order("created_at").limit(200),
    db.from("products").select("id,name").is("archived_at", null).order("name").limit(1000)]);
  if (error) throw error;
  return (
    <div className="space-y-5">
      <h1 className="title">Photo library</h1>
      <p className="text-white/60">Upload your downloaded Facebook photos here, then assign them to products. 200 unassigned photos show at a time.</p>
      <BulkUploader target="library" />
      <PhotoLibrary photos={photos} products={products || []} />
    </div>
  );
}
