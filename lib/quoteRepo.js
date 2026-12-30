const check = ({ data, error }) => { if (error) throw error; return data; };

export const quoteRepo = (db) => ({
  findByKey: async (key) => check(await db.from("quote_requests").select("id").eq("idempotency_key", key).maybeSingle()),
  findProduct: async (id) => check(await db.from("products").select("id,name,slug,sku,part_number,currency,effective_price")
    .eq("id", id).eq("is_published", true).is("archived_at", null).maybeSingle()),
  async insert(row) {
    const { data, error } = await db.from("quote_requests").insert(row).select().single();
    if (error?.code === "23505") return { duplicate: true };
    if (error) throw error;
    return { quote: data };
  },
  setEmailStatus: async (id, email_status, email_error) => check(await db.from("quote_requests").update({ email_status, email_error }).eq("id", id)),
});
