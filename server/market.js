import { readFileSync } from "node:fs";
import { z } from "zod";
const model = JSON.parse(
  readFileSync(new URL("../data/market-model.json", import.meta.url), "utf8"),
);
export function marketInfo() {
  const {
    version,
    snapshot,
    target,
    models,
    cities,
    metrics,
    rows,
    split,
    source,
    license,
  } = model;
  return {
    version,
    snapshot,
    target,
    models,
    cities,
    metrics,
    rows,
    split,
    source,
    license,
  };
}
const schema = z
  .object({
    model: z.string(),
    city: z.string(),
    age: z.number().int().min(1).max(25),
    km: z.number().int().min(0).max(500000),
    owners: z.number().int().min(1).max(4),
  })
  .strict();
export function marketPredict(raw) {
  const input = schema.parse(raw);
  const bike = model.models.find((x) => x.name === input.model);
  if (!bike)
    throw new Error(
      "This model has insufficient historical training data. Choose a supported model.",
    );
  if (!(input.city in model.categories.city))
    throw new Error("City is not supported by the historical model.");
  const values = [input.age, Math.log1p(input.km / 1000), input.owners];
  const contributions = values.map((value, i) => ({
    name: ["Age", "Mileage", "Ownership"][i],
    logEffect:
      ((value - model.numeric.means[i]) / model.numeric.scales[i]) *
      model.numeric.coefficients[i],
  }));
  const modelEffect = model.categories.bike_name[input.model];
  const cityEffect = model.categories.city[input.city];
  const logPrediction =
    model.intercept +
    modelEffect +
    cityEffect +
    contributions.reduce((s, x) => s + x.logEffect, 0);
  const value = Math.exp(logPrediction);
  return {
    input,
    prediction: Math.round(value),
    range: {
      low: Math.round(value * Math.exp(-model.logIntervalRadius)),
      high: Math.round(value * Math.exp(model.logIntervalRadius)),
    },
    contributions: [
      ...contributions,
      { name: "Model identity", logEffect: modelEffect },
      { name: "City", logEffect: cityEffect },
    ].map((x) => ({ ...x, multiplier: Math.exp(x.logEffect) })),
    baseline: Math.round(Math.exp(model.intercept)),
    trainingExamples: bike.trainRows,
    snapshot: model.snapshot,
    version: model.version,
    metrics: model.metrics,
    warnings: [
      "Historical June 2021 listing-price benchmark. Not a current-market quote or verified transaction price.",
      ...(input.age < bike.minAge || input.age > bike.maxAge
        ? [
            "Age is outside the observed range for this model. This is extrapolation; use with caution.",
          ]
        : []),
      ...(input.km < bike.minKm || input.km > bike.maxKm
        ? ["Mileage is outside the observed range for this model."]
        : []),
      "Variant, condition, service history, insurance and accident status were not in the dataset and are not predicted here.",
    ],
  };
}
