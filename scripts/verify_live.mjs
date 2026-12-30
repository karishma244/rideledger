import { chromium, request } from "@playwright/test";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const baseURL = process.argv[2];
if (!baseURL?.startsWith("https://"))
  throw new Error("Supply the confirmed HTTPS app URL.");
await mkdir("storage", { recursive: true });
await mkdir("output", { recursive: true });
let account = {
  name: "Assessment Reviewer",
  email:
    process.env.LIVE_REVIEW_EMAIL || `smoke-${Date.now()}@rideledger.local`,
  password: randomBytes(18).toString("base64url"),
};
const credentialsPath = "storage/LIVE_REVIEW_CREDENTIALS.json";
try {
  const previous = JSON.parse(await readFile(credentialsPath, "utf8"));
  if (previous.url === baseURL)
    account = {
      name: previous.name,
      email: previous.email,
      password: previous.password,
    };
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
// Save before registration so an interrupted check never loses the generated credential.
await writeFile(
  credentialsPath,
  JSON.stringify({ url: baseURL, ...account }, null, 2),
);
const client = await request.newContext({ baseURL, timeout: 90000 });
const expectStatus = async (response, status) => {
  assert.equal(
    response.status(),
    status,
    `${response.url()} returned ${response.status()}: ${(await response.text()).slice(0, 200)}`,
  );
  return response.json();
};
assert.equal(
  (await expectStatus(await client.get("/api/health"), 200)).status,
  "ok",
);
await expectStatus(await client.get("/api/catalog"), 401);
const registration = await client.post("/api/auth/register", { data: account });
const signup =
  registration.status() === 409
    ? await expectStatus(
        await client.post("/api/auth/login", {
          data: { email: account.email, password: account.password },
        }),
        200,
      )
    : await expectStatus(registration, 201);
assert.equal(signup.user.email, account.email);
assert.equal(signup.user.password_hash, undefined);
const cookie = await client.storageState();
assert.ok(
  cookie.cookies.some(
    (x) => x.name === "rideledger_session" && x.httpOnly && x.secure,
  ),
);
const catalog = await expectStatus(await client.get("/api/catalog"), 200);
const bike = {
  make: "Royal Enfield",
  model: "Classic 350",
  variant: "Halcyon",
  year: catalog.currentYear - 3,
  km: 24000,
  owners: 1,
  condition: "good",
  service: "complete",
  insurance: "active",
  accident: false,
};
const valuation = await expectStatus(
  await client.post("/api/estimates", { data: bike }),
  200,
);
assert.ok(valuation.fairValue > 0);
assert.equal(
  valuation.basePrice + valuation.factors.reduce((sum, f) => sum + f.amount, 0),
  valuation.fairValue,
);
const record = (
  await expectStatus(await client.post("/api/saved", { data: bike }), 201)
).estimate;
assert.ok(record.savedAt);
assert.equal(
  (await expectStatus(await client.get("/api/saved"), 200)).estimates[0].id,
  record.id,
);
const shared = await expectStatus(
  await client.post(`/api/saved/${record.id}/share`, { data: {} }),
  200,
);
const anonymous = await request.newContext({ baseURL });
const publicReport = await expectStatus(
  await anonymous.get(`/api/shared/${shared.token}`),
  200,
);
assert.equal(publicReport.estimate.fairValue, record.fairValue);
assert.ok(!JSON.stringify(publicReport).includes(account.email));
await expectStatus(await client.delete(`/api/saved/${record.id}/share`), 200);
await expectStatus(await anonymous.get(`/api/shared/${shared.token}`), 404);
await expectStatus(await client.post("/api/auth/logout", { data: {} }), 200);
await expectStatus(await client.get("/api/saved"), 401);
await expectStatus(
  await client.post("/api/auth/login", {
    data: { email: account.email, password: account.password },
  }),
  200,
);
assert.equal(
  (await expectStatus(await client.get("/api/saved"), 200)).estimates[0].id,
  record.id,
);
const historical = await expectStatus(
  await client.post("/api/market/predict", {
    data: {
      model: "Royal Enfield Classic 350cc",
      city: "Delhi",
      age: 4,
      km: 24000,
      owners: 1,
    },
  }),
  200,
);
assert.ok(historical.prediction > 0);
const browser = await chromium.launch({ headless: true });
try {
  const guest = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const entry = await guest.newPage();
  await entry.goto(baseURL);
  await entry.locator(".auth-page").waitFor();
  await entry.screenshot({ path: "output/live-signin.png", fullPage: true });
  await guest.close();
  const context = await browser.newContext({
    storageState: await client.storageState(),
    viewport: { width: 1440, height: 1100 },
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(baseURL);
  await page.getByRole("button", { name: "Continue to history" }).click();
  await page.getByRole("button", { name: "Review details" }).click();
  await page.getByRole("button", { name: "Find my bike's value" }).click();
  await page.locator(".big-price").waitFor();
  const downloadPromise = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Download PDF report", exact: true })
    .click();
  const file = await downloadPromise;
  assert.equal(file.suggestedFilename(), "rideledger-valuation.pdf");
  await file.saveAs("output/live-valuation.pdf");
  assert.equal(
    (await readFile("output/live-valuation.pdf")).subarray(0, 4).toString(),
    "%PDF",
  );
  await page.screenshot({ path: "output/live-estimate.png", fullPage: true });
  assert.deepEqual(errors, []);
  await context.close();
} finally {
  await browser.close();
  await client.dispose();
  await anonymous.dispose();
}
await writeFile(
  "storage/LIVE_REVIEW_CREDENTIALS.txt",
  `RideLedger deployed reviewer account\nURL: ${baseURL}\nEmail: ${account.email}\nPassword: ${account.password}\n\nFree Render PostgreSQL expires January 29, 2027. These credentials are not committed to GitHub.\n`,
);
console.log(
  JSON.stringify({
    status: "passed",
    url: baseURL,
    checks: [
      "HTTPS health",
      "authentication required",
      "registration",
      "Secure HttpOnly cookie",
      "valuation reconciliation",
      "PostgreSQL save/reload",
      "public share",
      "share revocation",
      "logout/login",
      "persisted account report",
      "historical inference",
      "browser sign-in screen",
      "PDF download signature",
    ],
    credentialsFile: "storage/LIVE_REVIEW_CREDENTIALS.txt",
  }),
);
