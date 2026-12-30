import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { compareObservations } from "../server/comparables.js";
const data = JSON.parse(
  readFileSync(
    new URL("../data/listing-observations.json", import.meta.url),
    "utf8",
  ),
);
const query = {
  make: "Royal Enfield",
  model: "Hunter 350",
  year: 2023,
  km: 24000,
  owners: 1,
};
test("matched observation median is based on sufficient recent comparable facts", () => {
  const result = compareObservations(
    query,
    data,
    new Date("2026-12-30T12:00:00Z"),
  );
  assert.equal(result.status, "observed-sample");
  assert.ok(result.count >= 3);
  assert.ok(
    result.median >= result.range.low && result.median <= result.range.high,
  );
  assert.equal(result.sourceName, "Royal Enfield Reown");
  assert.ok(
    result.matches.every(
      (row) =>
        Math.abs(row.year - query.year) <= 1 &&
        Math.abs(row.km - query.km) <= 15000,
    ),
  );
});
test("duplicate facts do not inflate sample size", () => {
  const doubled = {
    ...data,
    rows: [
      ...data.rows,
      ...data.rows.map((x) => ({ ...x, id: x.id + "-copy" })),
    ],
  };
  assert.equal(
    compareObservations(query, data, new Date("2026-12-30")).count,
    compareObservations(query, doubled, new Date("2026-12-30")).count,
  );
});
test("stale, insufficient and unknown-city samples withhold a median", () => {
  const stale = compareObservations(query, data, new Date("2027-02-01"));
  assert.equal(stale.status, "stale");
  assert.equal(stale.median, null);
  const city = compareObservations(
    { ...query, city: "Delhi" },
    data,
    new Date("2026-12-30"),
  );
  assert.equal(city.count, 0);
  assert.equal(city.median, null);
  const insufficient = compareObservations(
    { ...query, model: "Classic 350" },
    data,
    new Date("2026-12-30"),
  );
  assert.equal(insufficient.median, null);
});
test("future observation dates and invalid filters are rejected", () => {
  assert.throws(() => compareObservations(query, data, new Date("2026-12-01")));
  assert.throws(() =>
    compareObservations({ ...query, km: -1 }, data, new Date("2026-12-30")),
  );
});
