import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { marketInfo, marketPredict } from "../server/market.js";
test("JavaScript inference agrees with sklearn held-out fixtures", () => {
  const fixtures = JSON.parse(
    readFileSync(
      new URL("../data/inference-fixtures.json", import.meta.url),
      "utf8",
    ),
  );
  for (const item of fixtures)
    assert.equal(marketPredict(item.input).prediction, item.prediction);
});
test("historical model rejects unknown categories and exposes evaluation scope", () => {
  assert.throws(() =>
    marketPredict({
      model: "Unknown",
      city: "Delhi",
      age: 4,
      km: 24000,
      owners: 1,
    }),
  );
  assert.throws(() =>
    marketPredict({
      model: "Royal Enfield Classic 350cc",
      city: "Unknown",
      age: 4,
      km: 24000,
      owners: 1,
    }),
  );
  const info = marketInfo();
  assert.equal(
    info.rows.train + info.rows.calibration + info.rows.test,
    info.rows.clean,
  );
  assert.equal(info.snapshot, "2021-06-01");
});
