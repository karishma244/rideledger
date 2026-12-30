import test from "node:test";
import assert from "node:assert/strict";
import { estimate, catalog } from "../server/pricing.js";
const sample = {
  make: "Royal Enfield",
  model: "Classic 350",
  variant: "Halcyon",
  year: 2023,
  km: 24000,
  owners: 1,
  condition: "good",
  service: "complete",
  insurance: "active",
  accident: false,
};
test("known valuation matches hand calculation and reconciles all factors", () => {
  const r = estimate(sample, 2026);
  assert.equal(r.fairValue, Math.round(195919 * 0.8 * 0.9 ** 2 * 1.03));
  assert.equal(
    r.basePrice + r.factors.reduce((sum, f) => sum + f.amount, 0),
    r.fairValue,
  );
  assert.ok(r.buyingPrice < r.fairValue && r.sellingPrice > r.fairValue);
  assert.ok(r.range.low < r.fairValue && r.range.high > r.fairValue);
});
test("age, mileage, owners and accidents lower values", () => {
  const base = estimate(sample, 2026).fairValue;
  for (const change of [
    { year: 2020 },
    { km: 150000 },
    { owners: 4 },
    { accident: true },
    { condition: "poor" },
    { service: "none" },
    { insurance: "expired" },
  ]) {
    assert.ok(
      estimate({ ...sample, ...change }, 2026).fairValue < base,
      JSON.stringify(change),
    );
  }
});
test("mileage bonuses and deductions are capped", () => {
  assert.equal(
    estimate({ ...sample, year: 2010, km: 0 }, 2026).factors.find(
      (f) => f.key === "mileage",
    ).rate,
    0.05,
  );
  assert.equal(
    estimate({ ...sample, km: 500000 }, 2026).factors.find(
      (f) => f.key === "mileage",
    ).rate,
    -0.2,
  );
});
test("worst case has positive residual floor and balanced breakdown", () => {
  const r = estimate(
    {
      ...sample,
      year: 2001,
      km: 500000,
      owners: 5,
      condition: "poor",
      service: "none",
      accident: true,
      insurance: "expired",
    },
    2026,
  );
  assert.equal(r.fairValue, Math.round(r.basePrice * 0.08));
  assert.equal(
    r.basePrice + r.factors.reduce((sum, f) => sum + f.amount, 0),
    r.fairValue,
  );
  assert.ok(r.warnings.length >= 2);
});
test("invalid values and unsupported combinations are rejected", () => {
  for (const change of [
    { year: 2027 },
    { year: 2000 },
    { km: -1 },
    { km: 1.5 },
    { km: "24000" },
    { owners: 0 },
    { owners: 6 },
    { condition: "perfect" },
    { variant: "Invented" },
    { make: "Honda" },
    { accident: "false" },
    { extra: true },
  ])
    assert.throws(() => estimate({ ...sample, ...change }, 2026));
});
test("every catalog variant produces a valid estimate", () => {
  for (const bike of catalog)
    for (const variant of bike.variants)
      assert.ok(
        estimate(
          {
            ...sample,
            make: bike.make,
            model: bike.model,
            variant: variant.name,
          },
          2026,
        ).fairValue > 0,
      );
});
test("current-year zero-mileage bike is supported", () => {
  const r = estimate({ ...sample, year: 2026, km: 0 }, 2026);
  assert.equal(r.age, 0);
  assert.ok(Number.isFinite(r.fairValue));
});
test("inspection replaces the generic condition adjustment and reconciles", () => {
  const inspection = { tyres: "worn", engine: "repair", body: "scratched" };
  const r = estimate({ ...sample, inspection }, 2026);
  const same = estimate(
    { ...sample, condition: "excellent", inspection },
    2026,
  );
  assert.equal(r.fairValue, same.fairValue);
  assert.equal(r.factors.filter((x) => x.key === "condition").length, 1);
  assert.ok(
    Math.abs(r.factors.find((x) => x.key === "condition").rate + 0.23) < 1e-10,
  );
  assert.equal(
    r.basePrice + r.factors.reduce((s, x) => s + x.amount, 0),
    r.fairValue,
  );
});
