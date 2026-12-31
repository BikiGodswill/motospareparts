// Applies the column mapping and tidies each value. Nothing is filled in that the source did not supply.
const split = (text, by = /[;\n]/) => String(text || "").split(by).map((s) => s.trim()).filter(Boolean);
const year = (v) => (/^(19|20)\d{2}$/.test(String(v).trim()) ? Number(v) : null);
const clip = (v, n) => (v ? v.slice(0, n) : "");

export function parsePrice(raw) {
  let s = String(raw ?? "").replace(/[^0-9.,-]/g, "");
  if (!s || s.startsWith("-")) return null;
  s = /,\d{1,2}$/.test(s) ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  const n = Number(s);
  return Number.isFinite(n) && n > 0 && n <= 99999999 ? n : null;
}

export function parseFitment(text) {
  return split(text).map((item) => {
    const [make, model, from, to, engine, variant] = item.split("|").map((p) => p.trim());
    const a = year(from), b = year(to);
    return make ? { make, model: model || null, year_from: a && b ? Math.min(a, b) : a, year_to: a && b ? Math.max(a, b) : b, engine: engine || null, variant: variant || null } : null;
  }).filter(Boolean);
}

export function mapRow(record, mapping, { trustFitment = false } = {}) {
  const get = (key) => String((mapping[key] && record[mapping[key]]) ?? "").trim();
  const compat = [];
  if (trustFitment) {
    compat.push(...parseFitment(get("compatibility")));
    if (get("make")) {
      const [from, to = from] = split(get("year"), /[-–—]| to /);
      compat.push(...parseFitment([get("make"), get("model"), from, to].map((v) => v || "").join("|")));
    }
  }
  const specs = split(get("specs")).map((line) => {
    const at = line.indexOf(":");
    return at > 0 && line.slice(at + 1).trim() ? { label: line.slice(0, at).trim(), value: line.slice(at + 1).trim() } : null;
  }).filter(Boolean);
  const condition = get("condition").toLowerCase();
  const currency = get("currency").toUpperCase();
  const web = (v) => (/^https?:\/\//i.test(v) ? v : "");
  return {
    name: clip(get("name"), 160), category: get("category"), subcategory: get("subcategory"),
    brand: clip(get("brand"), 80), manufacturer: clip(get("manufacturer"), 120),
    part_number: clip(get("part_number"), 80), oem_number: clip(get("oem_number"), 80),
    description: clip(get("description"), 20000), product_type: clip(get("product_type"), 80),
    condition: ["new", "used", "refurbished"].includes(condition) ? condition : "",
    price: parsePrice(get("price")), currency: /^[A-Z]{3}$/.test(currency) ? currency : "",
    tags: split(get("tags"), /[;,|]/).slice(0, 30), compat: compat.slice(0, 100), specs: specs.slice(0, 60),
    seo_title: get("seo_title"), seo_description: get("seo_description"),
    source_url: web(get("source_url")), source_id: clip(get("source_id"), 120), image_url: web(get("image_url")),
  };
}

const code = (v) => String(v || "").toLowerCase().replace(/[^a-z0-9]/g, "");

// problems the administrator can see before anything is sent to the database
export function checkRows(rows) {
  const seen = new Set();
  return rows.map((row) => {
    const errors = [], warnings = [];
    if (row.name.length < 2) errors.push("Product name is missing");
    if (!row.category) errors.push("Category is missing");
    if (!row.brand && !row.manufacturer) errors.push("Brand or manufacturer is missing");
    const brand = code(row.brand || row.manufacturer);
    const keys = [row.source_id && `id:${row.source_id}`, code(row.part_number) && `p:${brand}:${code(row.part_number)}`,
      !row.part_number && `n:${brand}:${code(row.name)}`].filter(Boolean);
    const duplicate = !errors.length && keys.some((k) => seen.has(k));
    if (!errors.length) keys.forEach((k) => seen.add(k));
    if (!row.description) warnings.push("No description");
    if (!row.part_number && !row.oem_number) warnings.push("No part number");
    if (!row.compat.length) warnings.push("No compatibility");
    if (row.price && !row.currency) warnings.push("Price has no currency: site currency is assumed");
    return { row, errors, warnings, duplicate };
  });
}

// keeps each request to the server well under its size limit
export function batches(list, maxRows = 200, maxChars = 400000) {
  const out = [];
  let current = [], size = 0;
  for (const item of list) {
    const length = JSON.stringify(item).length;
    if (current.length && (current.length >= maxRows || size + length > maxChars)) { out.push(current); current = []; size = 0; }
    current.push(item);
    size += length;
  }
  if (current.length) out.push(current);
  return out;
}
