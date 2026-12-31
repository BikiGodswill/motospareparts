// shared by the catalogue list and its "apply to all matching" bulk actions
export function matchingProducts(db, { q = "", source = "", status = "", listing = "catalogue" }, columns, options) {
  let query = db.from("products").select(source ? `${columns},product_sources!inner(source_name)` : columns, options).is("archived_at", null);
  if (listing !== "all") query = query.eq("listing", listing);
  if (source) query = query.eq("product_sources.source_name", source);
  if (status) query = query.eq("is_published", status === "published");
  const term = q.toLowerCase().replace(/[%_\\]/g, "").trim();
  if (term) query = query.ilike("search_text", `%${term}%`);
  return query;
}
