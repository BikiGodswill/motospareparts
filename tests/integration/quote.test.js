// Quote flow with an in-memory repository and a fake mail transport.
import test from "node:test";
import assert from "node:assert/strict";
import { createQuote } from "../../lib/quotes.js";
import { sendEmail } from "../../lib/email/send.js";

const settings = { business_name: "Motorcycle Parts & Accessories", email: "shop@example.com", location: "Maryland City", currency: "USD", quote_recipient: "owner@example.com" };
const input = { productId: "p1", name: "<b>John</b>", email: "john@example.com", phone: "+123456789", message: "Hello there", idempotencyKey: "k1" };

function memoryRepo() {
  const rows = [];
  return {
    rows,
    findByKey: async (k) => rows.find((r) => r.idempotency_key === k),
    findProduct: async (id) => (id === "p1" ? { id, name: "Rear Shock", slug: "rear-shock", sku: "RS1", effective_price: 120 } : null),
    insert: async (row) => { const quote = { ...row, id: `q${rows.length + 1}`, created_at: new Date().toISOString() }; rows.push(quote); return { quote }; },
    setEmailStatus: async (id, email_status, email_error) => Object.assign(rows.find((r) => r.id === id), { email_status, email_error }),
  };
}

test("stores a snapshot and emails admin and customer", async () => {
  const repo = memoryRepo(), sent = [];
  await createQuote(input, { repo, settings, send: async (m) => sent.push(m) });
  assert.equal(repo.rows[0].product_price_snapshot, 120);
  assert.equal(repo.rows[0].email_status, "sent");
  assert.deepEqual(sent.map((m) => m.to), ["owner@example.com", "john@example.com"]);
  assert.match(sent[0].html, /&lt;b&gt;John/);
  assert.match(sent[0].html, /\/products\/rear-shock/);
  assert.doesNotMatch(sent[1].html, /Hello there/);
});
test("keeps the quote when email fails", async () => {
  const repo = memoryRepo();
  const result = await createQuote(input, { repo, settings, send: async () => { throw new Error("provider down"); } });
  assert.ok(result.quote);
  assert.equal(repo.rows[0].email_status, "failed");
  assert.equal(repo.rows[0].email_error, "provider down");
});
test("ignores a repeated submission and rejects unknown products", async () => {
  const repo = memoryRepo(), deps = { repo, settings, send: async () => {} };
  await createQuote(input, deps);
  assert.ok((await createQuote(input, deps)).duplicate);
  assert.equal(repo.rows.length, 1);
  assert.ok((await createQuote({ ...input, productId: "gone", idempotencyKey: "k2" }, deps)).error);
});
test("email provider request is well formed", async (t) => {
  let request;
  t.mock.method(globalThis, "fetch", async (url, options) => { request = { url, ...options }; return { ok: true }; });
  process.env.RESEND_API_KEY = "test-key";
  process.env.EMAIL_PROVIDER = "resend";
  await sendEmail({ to: "a@b.co", subject: "S", html: "<p>x</p>" }, { sender_email: "shop@example.com", sender_name: "Shop" });
  assert.equal(request.url, "https://api.resend.com/emails");
  assert.equal(request.headers.Authorization, "Bearer test-key");
  assert.equal(JSON.parse(request.body).from, "Shop <shop@example.com>");
});
