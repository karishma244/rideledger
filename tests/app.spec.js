import { registerSession } from "./helpers.js";
import { test, expect } from "@playwright/test";

test("API validates input, JSON errors and unknown routes", async ({
  request,
}) => {
  expect((await request.get("/api/health")).status()).toBe(200);
  expect((await request.get("/api/catalog")).status()).toBe(401);
  await registerSession(request);
  const catalog = await (await request.get("/api/catalog")).json();
  expect(catalog.bikes.length).toBe(10);
  const invalid = await request.post("/api/estimates", { data: { km: -1 } });
  expect(invalid.status()).toBe(422);
  expect((await invalid.json()).fields.length).toBeGreaterThan(0);
  const malformed = await request.post("/api/estimates", {
    data: "{oops",
    headers: { "Content-Type": "application/json" },
  });
  expect(malformed.status()).toBe(400);
  expect((await request.get("/api/missing")).status()).toBe(404);
  const oversized = await request.post("/api/estimates", {
    data: { text: "x".repeat(18000) },
  });
  expect(oversized.status()).toBe(413);
});

for (const viewport of [
  { name: "desktop", width: 1440, height: 1100 },
  { name: "mobile", width: 390, height: 844 },
]) {
  test(`${viewport.name}: estimate, explain, save, reload, delete and download`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await registerSession(page.request);
    await page.goto("/");
    await expect(
      page.getByRole("button", { name: "Continue to history" }),
    ).toBeEnabled();
    await expect(
      page.getByRole("heading", { name: /What's your/ }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `output/${viewport.name}-home.png`,
      fullPage: true,
    });
    await page.getByRole("button", { name: "Continue to history" }).click();
    await page.getByRole("button", { name: "Review details" }).click();
    await page.getByRole("button", { name: "Find my bike's value" }).click();
    await expect(page.locator(".big-price")).toContainText("₹");
    await expect(page.locator(".factor-detail")).toHaveCount(7);
    await page.locator(".factor-detail").first().locator("summary").click();
    await expect(
      page.locator(".factor-detail").first().locator("p"),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Save estimate", exact: true })
      .click();
    await expect(page.getByRole("status")).toContainText("saved");
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download PDF report" }).click();
    expect((await downloadPromise).suggestedFilename()).toBe(
      "rideledger-valuation.pdf",
    );
    await page.screenshot({
      path: `output/${viewport.name}-result.png`,
      fullPage: true,
    });
    await page.reload();
    await page.getByRole("button", { name: /Saved estimates/ }).click();
    await expect(page.locator(".saved-item")).toHaveCount(1);
    await page.locator(".saved-item button").first().click();
    await expect(page.locator(".big-price")).toBeVisible();
    await page
      .getByRole("button", { name: "Explore our pricing approach" })
      .click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).not.toBeVisible();
    await page.getByRole("button", { name: /Saved estimates/ }).click();
    await page.getByRole("button", { name: /Delete saved/ }).click();
    await expect(page.locator(".saved-item")).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}

test("make change updates models and variants, reset restores defaults", async ({
  page,
}) => {
  await registerSession(page.request);
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Continue to history" }),
  ).toBeEnabled();
  await page.getByLabel("Make / Brand").selectOption("Honda");
  await expect(page.getByLabel("Model", { exact: true })).toHaveValue(
    "Activa 6G",
  );
  await expect(page.getByLabel("Variant", { exact: true })).toHaveValue(
    "Standard",
  );
  await page.getByRole("button", { name: "Continue to history" }).click();
  await page.getByRole("button", { name: "Review details" }).click();
  await page.getByRole("button", { name: "Find my bike's value" }).click();
  await expect(page.locator(".result-bike")).toContainText("Activa 6G");
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.getByLabel("Make / Brand")).toHaveValue("Royal Enfield");
  await expect(page.locator(".empty-result")).toBeVisible();
});
