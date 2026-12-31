import { escapeHtml as e, formatPrice, siteUrl, LOGO, REQUEST_TYPE } from "../utils.js";

const row = (label, value) => value
  ? `<tr><td style="padding:8px 0;color:#777;font-size:12px;text-transform:uppercase">${label}</td></tr><tr><td style="padding:0 0 10px;color:#111;font-size:16px">${value}</td></tr>` : "";
const button = (href, label) => `<a href="${e(href)}" style="display:inline-block;background:#c1121f;color:#fff;text-decoration:none;padding:13px 24px;font-weight:700;margin:8px 8px 0 0">${label}</a>`;

function layout({ settings, title, body }) {
  const logo = `<img src="${e(settings.logo_url || siteUrl(LOGO))}" alt="" width="80" height="80" style="display:block;margin-bottom:12px">`;
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#f4f2ef;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:20px 10px">
<table role="presentation" width="100%" style="max-width:600px;background:#fff">
<tr><td style="background:#08080a;border-bottom:4px solid #c1121f;padding:24px;color:#fff">${logo}<div style="font-size:13px;letter-spacing:2px">${e(settings.business_name)}</div><h1 style="margin:8px 0 0;font-size:24px">${title}</h1></td></tr>
<tr><td style="padding:24px"><table role="presentation" width="100%">${body}</table></td></tr></table></td></tr></table></body></html>`;
}

const when = (d) => new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/New_York", timeZoneName: "short" }).format(new Date(d));
const priceOf = (q) => (q.product_name_snapshot ? formatPrice(q.product_price_snapshot, q.currency_snapshot || "USD") : "");

export function adminQuoteEmail(quote, settings, adminUrl) {
  const product = quote.product_name_snapshot || "General enquiry";
  const body = row("Customer", e(quote.customer_name)) + row("Email", e(quote.customer_email)) + row("WhatsApp / phone", e(quote.customer_phone))
    + row("Product", e(product))
    + row("Request type", e(REQUEST_TYPE[quote.request_type] || "")) + row("Price", e(priceOf(quote))) + row("SKU", e(quote.product_sku_snapshot || ""))
    + row("Message", e(quote.customer_message).replace(/\n/g, "<br>")) + row("Received", e(when(quote.created_at)))
    + `<tr><td>${quote.product_url_snapshot ? button(quote.product_url_snapshot, "View Product") : ""}${button(adminUrl, "Open in Dashboard")}</td></tr>`;
  return { subject: `New Quote Request: ${product}`.replace(/[\r\n]+/g, " "), html: layout({ settings, title: "New Quote Request", body }), replyTo: quote.customer_email };
}

export function customerQuoteEmail(quote, settings, notice) {
  // deliberately omits the free-text message so the form cannot be used to relay spam
  const body = `<tr><td style="font-size:16px;padding-bottom:12px">Thank you for your request. Our team will respond to you.</td></tr>`
    + (notice ? `<tr><td style="padding-bottom:12px">${e(notice)}</td></tr>` : "")
    + row("Product", e(quote.product_name_snapshot || "General enquiry")) + row("Price", e(priceOf(quote)))
    + row("Request date", e(when(quote.created_at)))
    + row("Contact us", `${e(settings.email)}${settings.whatsapp ? `<br>WhatsApp: ${e(settings.whatsapp)}` : ""}<br>${e(settings.location)}`);
  return { subject: `We received your request`, html: layout({ settings, title: "Request received", body }), replyTo: settings.email };
}
