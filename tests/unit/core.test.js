import { parseCsv, parseJson } from "../../lib/catalogue/parse.js";
import { suggestMapping } from "../../lib/catalogue/fields.js";
import { mapRow, checkRows, parsePrice } from "../../lib/catalogue/rows.js";
import { isPrivateAddress } from "../../lib/catalogue/fetchImage.js";
import test from "node:test";
import assert from "node:assert/strict";
import { formatPrice, slugify, whatsappLink, escapeHtml, safeUrl } from "../../lib/utils.js";
import { quoteSchema } from "../../lib/validation.js";
import { parseBlocks, parseInline } from "../../lib/markdown.js";
import { parseProduct, parseCompatibility } from "../../lib/admin/productInput.js";

const valid = { name: "John Doe", email: "john@example.com", phone: "+237 6 70 00 00 00", message: "Is it available?", idempotencyKey: crypto.randomUUID() };

test("price formatting", () => {
  assert.equal(formatPrice(120, "USD"), "$120");
  assert.equal(formatPrice("99.5", "USD"), "$99.50");
  assert.equal(formatPrice(null), "Price on request");
});
test("utilities", () => {
  assert.equal(slugify("Yamaha FZR600 – Rear Shock!"), "yamaha-fzr600-rear-shock");
  assert.equal(whatsappLink("+1 (234) 567", "a b"), "https://wa.me/1234567?text=a%20b");
  assert.equal(whatsappLink(""), null);
  assert.equal(escapeHtml(`<a x="1">`), "&lt;a x=&quot;1&quot;&gt;");
  assert.equal(safeUrl("javascript:alert(1)"), null);
  assert.equal(safeUrl("//evil.test"), null);
});
test("quote validation accepts international numbers and rejects bad input", () => {
  assert.ok(quoteSchema.safeParse(valid).success);
  assert.ok(quoteSchema.safeParse({ ...valid, phone: "+44 20 7946 0958" }).success);
  assert.ok(!quoteSchema.safeParse({ ...valid, email: "nope" }).success);
  assert.ok(!quoteSchema.safeParse({ ...valid, phone: "-------" }).success);
  assert.ok(!quoteSchema.safeParse({ ...valid, website: "bot" }).success);
});
test("markdown subset", () => {
  assert.deepEqual(parseBlocks("## Title\n\n- a\n- b").map((b) => b.type), ["h2", "ul"]);
  assert.equal(parseInline("**x** and [y](/z)")[2].href, "/z");
});

const form = (extra) => { const f = new FormData(); for (const [k, v] of Object.entries({ name: "Rear Shock", stock_status: "in_stock", price: "120", ...extra })) f.set(k, v); return f; };

test("product input", () => {
  const { data, specs } = parseProduct(form({ tags: "a, b, a", specifications: "Length: 320 mm" }));
  assert.equal(data.slug, "rear-shock");
  assert.equal(data.price, 120);
  assert.equal(data.brand_id, null);
  assert.deepEqual(data.tags, ["a", "b"]);
  assert.deepEqual(specs, [{ label: "Length", value: "320 mm" }]);
  assert.throws(() => parseProduct(form({ sale_price: "200" })), /Sale price/);
  assert.throws(() => parseCompatibility("Yamaha | R1 | 2001 | 1999"), /reversed/);
});

test("a product saves without any price", () => {
  const { data } = parseProduct(form({ price: "", sale_price: "" }));
  assert.equal(data.price, null);
  assert.equal(data.sale_price, null);
});

test("import rows are mapped without inventing anything", () => {
  const records = parseCsv('Title,Manufacturer,MPN,Category,Make,Model,Year,Price\n"Shock, rear",Acme,AC-1,Suspension,Yamaha,FZR600,1989-1999,\n"Shock, rear",Acme,ac 1,Suspension,,,,');
  const mapping = suggestMapping(Object.keys(records[0]));
  assert.equal(mapping.price, undefined);
  const trusted = mapRow(records[0], mapping, { trustFitment: true });
  assert.deepEqual([trusted.name, trusted.price, trusted.compat[0].year_from, trusted.compat[0].year_to], ["Shock, rear", null, 1989, 1999]);
  assert.equal(mapRow(records[0], mapping).compat.length, 0);
  assert.equal(checkRows(records.map((r) => mapRow(r, mapping)))[1].duplicate, true);
  assert.equal(parsePrice("1.299,50 EUR"), 1299.5);
  assert.equal(parsePrice("Contact for price"), null);
  assert.equal(parseJson('{"products":[{"name":"A","specifications":{"Length":"330 mm"}}]}')[0].specifications, "Length: 330 mm");
});

test("image downloads cannot reach private addresses", () => {
  for (const ip of ["127.0.0.1", "10.1.1.1", "192.168.0.5", "169.254.169.254", "::1", "fd00::1", "::ffff:127.0.0.1"]) assert.equal(isPrivateAddress(ip), true, ip);
  assert.equal(isPrivateAddress("93.184.216.34"), false);
});
