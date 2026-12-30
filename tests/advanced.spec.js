import { registerSession } from "./helpers.js";
import { test, expect } from "@playwright/test";
const sample = {
  make: "Royal Enfield",
  model: "Classic 350",
  variant: "Halcyon",
  year: new Date().getFullYear() - 3,
  km: 24000,
  owners: 1,
  condition: "good",
  service: "complete",
  insurance: "active",
  accident: false,
};

test("authentication, account ownership, sessions, sharing and revocation", async ({
  playwright,
  baseURL,
}) => {
  const a = await playwright.request.newContext({ baseURL }),
    b = await playwright.request.newContext({ baseURL });
  const email = `reviewer-${Date.now()}@example.com`,
    password = "LocalReview123!";
  expect((await a.get("/api/saved")).status()).toBe(401);
  const registration = await a.post("/api/auth/register", {
    data: { name: "Reviewer", email, password },
  });
  expect(registration.status()).toBe(201);
  expect(registration.headers()["set-cookie"]).toContain("HttpOnly");
  expect(registration.headers()["set-cookie"]).toContain("SameSite=Strict");
  expect((await registration.json()).user.password_hash).toBeUndefined();
  expect(
    (
      await a.post("/api/auth/register", {
        data: { name: "Reviewer", email, password },
      })
    ).status(),
  ).toBe(409);
  const record = (await (await a.post("/api/saved", { data: sample })).json())
    .estimate;
  expect((await (await a.get("/api/saved")).json()).estimates).toHaveLength(1);
  await b.post("/api/auth/register", {
    data: { name: "Other", email: `other-${Date.now()}@example.com`, password },
  });
  expect((await b.delete(`/api/saved/${record.id}`)).status()).toBe(404);
  expect(
    (await b.post(`/api/saved/${record.id}/share`, { data: {} })).status(),
  ).toBe(404);
  const shared = await (
    await a.post(`/api/saved/${record.id}/share`, { data: {} })
  ).json();
  const publicContext = await playwright.request.newContext({ baseURL });
  const snapshot = await (
    await publicContext.get(`/api/shared/${shared.token}`)
  ).json();
  expect(snapshot.estimate.fairValue).toBe(record.fairValue);
  expect(JSON.stringify(snapshot)).not.toContain(email);
  await a.delete(`/api/saved/${record.id}/share`);
  expect(
    (await publicContext.get(`/api/shared/${shared.token}`)).status(),
  ).toBe(404);
  await a.post("/api/auth/logout", { data: {} });
  expect((await a.get("/api/saved")).status()).toBe(401);
  expect(
    (
      await a.post("/api/auth/login", {
        data: { email, password: "wrong-password" },
      })
    ).status(),
  ).toBe(401);
  expect(
    (await a.post("/api/auth/login", { data: { email, password } })).status(),
  ).toBe(200);
  expect((await (await a.get("/api/saved")).json()).estimates).toHaveLength(1);
  expect(
    (
      await a.post("/api/auth/logout", {
        data: {},
        headers: { Origin: "https://untrusted.example" },
      })
    ).status(),
  ).toBe(403);
  await a.delete(`/api/saved/${record.id}`);
  await Promise.all([a.dispose(), b.dispose(), publicContext.dispose()]);
});

test("historical model uses actual data and rejects unsupported inputs", async ({
  request,
}) => {
  await registerSession(request);
  const info = await (await request.get("/api/market")).json();
  expect(info.rows.raw).toBe(32648);
  expect(info.rows.clean).toBeLessThan(info.rows.raw);
  expect(info.snapshot).toBe("2021-06-01");
  const response = await request.post("/api/market/predict", {
    data: {
      model: "Royal Enfield Classic 350cc",
      city: "Delhi",
      age: 4,
      km: 24000,
      owners: 1,
    },
  });
  expect(response.status()).toBe(200);
  const r = await response.json();
  expect(r.range.low).toBeLessThan(r.prediction);
  expect(r.range.high).toBeGreaterThan(r.prediction);
  expect(r.warnings.join(" ")).toContain("Not a current-market");
  expect(
    (
      await request.post("/api/market/predict", {
        data: { model: "Hunter 350", city: "Delhi", age: 1, km: 0, owners: 1 },
      })
    ).status(),
  ).toBe(422);
});

for (const mobile of [false, true]) {
  test(`${mobile ? "mobile" : "desktop"} advanced UI: inspection, simulator, PDF, comparison, market and sign up`, async ({
    page,
  }) => {
    if (mobile) await page.setViewportSize({ width: 390, height: 844 });
    await registerSession(page.request);
    await page.goto("/");
    await expect(
      page.getByRole("button", { name: "Continue to history" }),
    ).toBeEnabled();
    await page.getByRole("button", { name: "Continue to history" }).click();
    await page.getByText("Want a more detailed condition check?").click();
    await page.getByLabel("Use detailed assessment").check();
    await page.getByLabel("Tyres", { exact: true }).selectOption("worn");
    await page.getByRole("button", { name: "Review details" }).click();
    await page.getByRole("button", { name: "Find my bike's value" }).click();
    await expect(
      page.getByText("Detailed condition assessment", { exact: true }),
    ).toBeVisible();
    await page.getByLabel("Scenario condition").selectOption("excellent");
    await expect(page.locator(".scenario-result")).toContainText("vs original");
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download PDF report" }).click();
    const report = await download;
    expect(report.suggestedFilename()).toBe("rideledger-valuation.pdf");
    if (!mobile) await report.saveAs("output/sample-valuation.pdf");
    await page
      .getByRole("button", { name: "Save estimate", exact: true })
      .click();
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await page.getByLabel("Make / Brand").selectOption("Honda");
    await page.getByRole("button", { name: "Continue to history" }).click();
    await page.getByRole("button", { name: "Review details" }).click();
    await page.getByRole("button", { name: "Find my bike's value" }).click();
    await page
      .getByRole("button", { name: "Save estimate", exact: true })
      .click();
    await page.getByRole("button", { name: /Saved estimates/ }).click();
    await page.getByRole("button", { name: "Compare", exact: true }).click();
    await expect(
      page.getByRole("dialog", { name: "Compare saved estimates" }),
    ).toBeVisible();
    await expect(page.locator(".comparison-table")).toContainText(
      "Classic 350",
    );
    await page.keyboard.press("Escape");
    await expect(page.locator(".archive-section > details")).toHaveAttribute(
      "open",
      "",
    );
    await page
      .getByRole("button", { name: "Explore historical price", exact: true })
      .click();
    await expect(page.locator(".market-result")).toContainText(
      "Predicted historical listing price",
    );
    await page.reload();
    await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
    await page.getByRole("button", { name: /Saved estimates/ }).click();
    await page.locator(".saved-item button").first().click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page
      .getByRole("button", { name: "Price overview", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Save estimate", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Share valuation", exact: true })
      .click();
    await expect(page.getByLabel("Shareable valuation link")).toHaveValue(
      /share=/,
    );
    const link = await page.getByLabel("Shareable valuation link").inputValue();
    await page.getByRole("button", { name: "Sign out" }).click();
    await page.goto(link);
    await expect(page.locator(".result-bike")).toContainText("Activa 6G");
    await page.screenshot({
      path: `output/${mobile ? "mobile" : "desktop"}-shared.png`,
      fullPage: true,
    });
  });
}

test("observed sample API and three-step UI expose source limits and city filtering", async ({
  page,
  request,
}) => {
  await registerSession(request);
  const response = await request.post("/api/comparables", {
    data: {
      make: "Royal Enfield",
      model: "Hunter 350",
      year: 2023,
      km: 24000,
      owners: 1,
    },
  });
  expect(response.status()).toBe(200);
  const sample = await response.json();
  expect(sample.count).toBeGreaterThanOrEqual(3);
  expect(sample.sourceUrl).toContain("royalenfield.com");
  expect(sample.limitations).toContain("not a market prediction");
  await registerSession(page.request);
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Continue to history" }),
  ).toBeEnabled();
  await page.getByLabel("Model", { exact: true }).selectOption("Hunter 350");
  await page.getByLabel("Registration year").selectOption("2023");
  await page.getByRole("button", { name: "Continue to history" }).click();
  await page.getByRole("button", { name: "Review details" }).click();
  await expect(page.locator(".review-bike")).toContainText("Hunter 350");
  await page.getByRole("button", { name: "Find my bike's value" }).click();
  await expect(page.locator(".evidence-source")).toContainText(
    "Royal Enfield Reown",
  );
  await page.getByLabel("Comparable city").fill("Delhi");
  await expect(page.locator(".evidence-empty")).toContainText("0 matches");
  expect(await page.locator(".evidence-price").count()).toBe(0);
});

test("reduced-motion UI stays visible with all animations disabled", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await registerSession(page.request);
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /What's your/ }),
  ).toBeVisible();
  await expect(page.locator(".result-card")).toBeVisible();
  expect(
    await page
      .locator(".bike-stage .motorcycle")
      .evaluate((el) => getComputedStyle(el).animationName),
  ).toBe("none");
});

for (const mobile of [false, true]) {
  test(`${mobile ? "mobile" : "desktop"} login-first theme and password toggle`, async ({
    page,
  }) => {
    await page.setViewportSize(
      mobile ? { width: 390, height: 844 } : { width: 1440, height: 1000 },
    );
    await page.goto("/");
    await expect(page.locator(".auth-page")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Continue to history" }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: /Continue without/ }),
    ).toHaveCount(0);
    await page.getByLabel("Password", { exact: true }).fill("PreviewOnly123");
    await page
      .getByRole("button", { name: "Show password", exact: true })
      .click();
    await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute(
      "type",
      "text",
    );
    await page
      .getByRole("button", { name: "Hide password", exact: true })
      .click();
    await page.getByLabel("Password", { exact: true }).fill("");
    await page.screenshot({
      path: `output/${mobile ? "mobile" : "desktop"}-signin.png`,
      fullPage: true,
    });
    await page
      .getByRole("button", { name: "Create account", exact: true })
      .click();
    await expect(page.getByLabel("Your name")).toBeVisible();
    await page.screenshot({
      path: `output/${mobile ? "mobile" : "desktop"}-register.png`,
      fullPage: true,
    });
  });
}

test("first visit requires login; logout returns to login and APIs are protected", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".auth-page")).toBeVisible();
  for (const endpoint of ["/api/catalog", "/api/market", "/api/saved"])
    expect((await page.request.get(endpoint)).status()).toBe(401);
  expect(
    (await page.request.post("/api/estimates", { data: sample })).status(),
  ).toBe(401);
  const email = `gate-${Date.now()}@example.com`,
    password = "ReviewLocal123!";
  await page
    .getByRole("button", { name: "Create account", exact: true })
    .click();
  await page.getByLabel("Your name").fill("Gate Reviewer");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Create my account" }).click();
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
  await expect(page.locator(".archive-section > details")).toHaveAttribute(
    "open",
    "",
  );
  await page.reload();
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.locator(".auth-page")).toBeVisible();
  expect((await page.request.get("/api/market")).status()).toBe(401);
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in to RideLedger" }).click();
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
});
