// Quote logic with injected repository and mailer, so it is testable without Supabase.
import { adminQuoteEmail, customerQuoteEmail } from "./email/templates.js";
import { siteUrl } from "./utils.js";

export async function notifyAdmin(quote, { repo, send, settings }) {
  try {
    const mail = adminQuoteEmail(quote, settings, siteUrl(`/admin/quotes/${quote.id}`));
    await send({ ...mail, to: settings.quote_recipient || process.env.ADMIN_EMAIL || settings.email }, settings);
    await repo.setEmailStatus(quote.id, "sent", null);
    return true;
  } catch (error) {
    console.error("Quote notification failed", quote.id, error.message);
    await repo.setEmailStatus(quote.id, "failed", error.message.slice(0, 500));
    return false;
  }
}

export async function createQuote(input, { repo, send, settings }) {
  if (await repo.findByKey(input.idempotencyKey)) return { duplicate: true };

  let product = null;
  if (input.productId) {
    product = await repo.findProduct(input.productId); // price and name come from the DB, never the browser
    if (!product) return { error: "This product is no longer available." };
  }

  const { quote, duplicate } = await repo.insert({
    product_id: product?.id ?? null,
    customer_name: input.name, customer_email: input.email, customer_phone: input.phone, customer_message: input.message,
    product_name_snapshot: product?.name ?? null,
    product_price_snapshot: product?.effective_price ?? null,
    currency_snapshot: product ? product.currency || settings.currency : null,
    product_sku_snapshot: product ? product.sku || product.part_number || null : null,
    product_url_snapshot: product ? siteUrl(`/products/${product.slug}`) : null,
    idempotency_key: input.idempotencyKey,
  });
  if (duplicate) return { duplicate: true };

  // The quote is stored; email problems must not fail the request.
  await notifyAdmin(quote, { repo, send, settings });
  try {
    await send({ ...customerQuoteEmail(quote, settings, settings.response_notice), to: quote.customer_email }, settings);
  } catch (error) {
    console.error("Customer confirmation failed", quote.id, error.message);
  }
  return { quote };
}
