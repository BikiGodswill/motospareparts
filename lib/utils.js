export function formatPrice(amount, currency = "USD") {
  if (amount === null || amount === undefined || amount === "") return "Price on request";
  return new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: Number.isInteger(Number(amount)) ? 0 : 2 }).format(Number(amount));
}

export const slugify = (text = "") =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

export const siteUrl = (path = "") => `${(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "")}${path}`;

export function whatsappLink(number, message = "") {
  const digits = String(number || "").replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ""}` : null;
}

export const LOGO = "/logo.png"; // replaced by the logo uploaded in Admin > Settings

export const escapeHtml = (v = "") => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const safeUrl = (url) => (/^(https?:\/\/|\/(?!\/)|mailto:)/i.test(url || "") ? url : null);

export const STOCK = { in_stock: "In stock", out_of_stock: "Out of stock", on_order: "On order" };
export const CONDITION = { new: "New", used: "Used", refurbished: "Refurbished" };
export const QUOTE_STATUS = { new: "New", contacted: "Contacted", in_progress: "In Progress", quoted: "Quoted", completed: "Completed", cancelled: "Cancelled" };
export const REQUEST_TYPE = { in_stock: "In-stock product", not_in_stock: "Inventory product not in stock", catalogue: "Catalogue / source request" };
export const SOURCING = { in_inventory: "Already in inventory", other_source: "Available from another source", to_source: "Needs to be sourced", unavailable: "No longer available" };
