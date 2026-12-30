// Run against a TEST Supabase project: it creates data and sends real email.
import { test, expect } from "@playwright/test";

const { E2E_ADMIN_EMAIL: email, E2E_ADMIN_PASSWORD: password } = process.env;
const pixel = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

test.describe.configure({ mode: "serial" });
test.skip(!email || !password, "Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD");

let part, category, brand;
test.beforeAll(({}, info) => {
  const id = `${info.project.name}-${Date.now()}`;
  part = `E2E Part ${id}`; category = `E2E Category ${id}`; brand = `E2E Brand ${id}`;
});

async function signIn(page) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
}

test("admin manages categories, brands and products", async ({ page }) => {
  await signIn(page);
  for (const [path, name] of [["categories", category], ["brands", brand]]) {
    await page.goto(`/admin/${path}/new`);
    await page.getByLabel("Name", { exact: true }).fill(name);
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByRole("link", { name })).toBeVisible();
  }
  await page.goto("/admin/products/new");
  await page.getByLabel("Product name").fill(part);
  await page.getByLabel("Price (optional)", { exact: true }).fill("120");
  await page.getByLabel("Brand").selectOption({ label: brand });
  await page.getByLabel(category).check();
  await page.getByLabel("Published").check();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("heading", { name: part })).toBeVisible();

  await page.getByText("Drop photos here").locator("input").setInputFiles({ name: "part.png", mimeType: "image/png", buffer: pixel });
  await expect(page.getByText("Primary")).toBeVisible();
  await page.getByLabel("Price (optional)", { exact: true }).fill("135.50");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved")).toBeVisible();
});

test("customer browses, searches, views photos and requests a quote", async ({ page }) => {
  await page.goto("/products");
  await page.getByRole("button", { name: "Search", exact: true }).first().click();
  await page.getByRole("dialog").getByRole("textbox", { name: "Search" }).fill(part);
  await page.getByRole("dialog").getByRole("link", { name: new RegExp(part) }).click();
  await expect(page.getByRole("heading", { level: 1, name: part })).toBeVisible();
  await page.getByRole("button", { name: "Open full screen image" }).click();
  await expect(page.getByText("1 / 1")).toBeVisible();
  await page.keyboard.press("Escape");

  await page.goto(`/products?q=${encodeURIComponent(part)}&min=100`);
  await page.getByRole("article").getByRole("button", { name: "Get Quote" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Full name").fill("E2E Customer");
  await dialog.getByLabel("Email address").fill(`e2e+${Date.now()}@example.com`);
  await dialog.getByLabel("WhatsApp number").fill("+1 555 010 0000");
  await dialog.getByRole("button", { name: "Send Quote Request" }).click();
  await expect(dialog.getByRole("heading", { name: "Quote Request Sent" })).toBeVisible();
});

test("admin views the quote and changes its status", async ({ page }) => {
  await signIn(page);
  await page.goto(`/admin/quotes?q=${encodeURIComponent(part)}`);
  await page.getByRole("link", { name: /E2E Customer/ }).click();
  await page.getByLabel("Status").selectOption("contacted");
  await page.getByRole("button", { name: "Update status" }).click();
  await expect(page.getByText("Saved")).toBeVisible();
});
