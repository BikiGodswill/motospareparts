import ActionForm from "./ActionForm";
import FieldInput from "./FieldInput";
import PhotoPicker from "./PhotoPicker";
import VehiclePicker from "./VehiclePicker";
import { saveProduct } from "@/app/admin/actions/products";
import { CONDITION, STOCK } from "@/lib/utils";

const compat = (rows = []) => rows.map((r) => [r.make, r.model, r.year_from, r.year_to, r.engine, r.variant].map((v) => v ?? "").join(" | ").replace(/( \| )+$/, "")).join("\n");
const specs = (rows = []) => [...rows].sort((a, b) => a.sort_order - b.sort_order).map((r) => `${r.label}: ${r.value}`).join("\n");

export default function ProductForm({ product: p = {}, brands, categories, photos = "" }) {
  const chosen = new Set((p.product_categories || []).map((c) => c.category_id));
  const field = (name, label, extra = {}) => <FieldInput field={{ name, label, ...extra }} value={p[name]} options={extra.options} />;
  return (
    <ActionForm action={saveProduct.bind(null, p.id || null)} className="max-w-3xl space-y-4">
      {!p.id && <PhotoPicker initial={photos} />}
      {field("name", "Product name", { required: true })}
      {field("slug", "URL slug (blank = from name)")}
      <label className="block"><span className="label">Type</span>
        <select name="listing" defaultValue={p.listing || "inventory"} className="input">
          <option value="inventory">In our inventory (stock status applies)</option>
          <option value="catalogue">Catalogue only (customers ask to confirm availability)</option>
        </select></label>
      <div className="grid gap-4 sm:grid-cols-2">
        {field("price", "Price (optional)", { type: "number", step: "0.01", min: "0" })}
        {field("sale_price", "Sale price (optional)", { type: "number", step: "0.01", min: "0" })}
        {field("currency", "Currency code (blank = site default)")}
        <label className="block"><span className="label">Stock status</span>
          <select name="stock_status" defaultValue={p.stock_status || "in_stock"} className="input">{Object.entries(STOCK).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        {field("sku", "SKU")}
        {field("part_number", "Part number")}
        {field("oem_number", "OEM / OE number")}
        {field("manufacturer", "Manufacturer")}
        {field("product_type", "Product type")}
        {field("brand_id", "Brand", { type: "select", options: brands.map((b) => [b.id, b.name]) })}
        {field("condition", "Condition", { type: "select", options: Object.entries(CONDITION) })}
        {field("location", "Location")}
      </div>
      <fieldset><legend className="label">Categories</legend>
        <div className="flex flex-wrap gap-3">{categories.map((c) => <label key={c.id} className="flex gap-1 text-sm"><input type="checkbox" name="categories" value={c.id} defaultChecked={chosen.has(c.id)} />{c.name}</label>)}</div>
      </fieldset>
      {field("description", "Description (## heading, - list, **bold**)", { type: "textarea", rows: 10 })}
      <label className="block"><span className="label">Compatibility (verified only), one per line: Make | Model | From year | To year | Engine | Variant</span><textarea name="compatibility" rows={4} className="input" defaultValue={compat(p.product_compatibility)} /></label>
      <VehiclePicker target="compatibility" />
      <label className="block"><span className="label">Specifications, one per line: Label: Value</span><textarea name="specifications" rows={4} className="input" defaultValue={specs(p.product_specifications)} /></label>
      <label className="block"><span className="label">Tags, comma separated</span><input name="tags" className="input" defaultValue={(p.tags || []).join(", ")} /></label>
      {field("notes", "Additional notes", { type: "textarea" })}
      {field("seo_title", "SEO title (max 70)")}
      {field("seo_description", "Meta description (max 170)", { type: "textarea", rows: 2 })}
      <div className="flex gap-6">{field("is_published", "Published", { type: "checkbox" })}{field("is_featured", "Featured", { type: "checkbox" })}</div>
    </ActionForm>
  );
}
