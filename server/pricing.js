import { z } from "zod";

// Illustrative replacement prices, not live dealer or market data.
export const catalog = [
  {
    make: "Royal Enfield",
    model: "Classic 350",
    variants: [
      { name: "Redditch", price: 193080 },
      { name: "Halcyon", price: 195919 },
      { name: "Signals", price: 213852 },
    ],
  },
  {
    make: "Royal Enfield",
    model: "Hunter 350",
    variants: [
      { name: "Retro", price: 149900 },
      { name: "Metro", price: 174655 },
    ],
  },
  {
    make: "Honda",
    model: "Activa 6G",
    variants: [
      { name: "Standard", price: 76684 },
      { name: "Deluxe", price: 79184 },
    ],
  },
  {
    make: "Honda",
    model: "Shine 125",
    variants: [
      { name: "Drum", price: 81400 },
      { name: "Disc", price: 85400 },
    ],
  },
  {
    make: "Bajaj",
    model: "Pulsar NS200",
    variants: [
      { name: "Standard", price: 158976 },
      { name: "Dual-channel ABS", price: 165000 },
    ],
  },
  {
    make: "Bajaj",
    model: "Pulsar 150",
    variants: [
      { name: "Single Disc", price: 110419 },
      { name: "Twin Disc", price: 115418 },
    ],
  },
  {
    make: "TVS",
    model: "Apache RTR 160",
    variants: [
      { name: "Drum", price: 120420 },
      { name: "Disc", price: 124420 },
    ],
  },
  {
    make: "TVS",
    model: "Jupiter",
    variants: [
      { name: "Standard", price: 73700 },
      { name: "ZX", price: 88300 },
    ],
  },
  {
    make: "Hero",
    model: "Splendor Plus",
    variants: [
      { name: "Standard", price: 75441 },
      { name: "Xtec", price: 79911 },
    ],
  },
  {
    make: "Yamaha",
    model: "MT-15",
    variants: [
      { name: "Standard", price: 168000 },
      { name: "Deluxe", price: 173500 },
    ],
  },
];

export function inputSchema(year = new Date().getFullYear()) {
  return z
    .object({
      make: z.string().min(1),
      model: z.string().min(1),
      variant: z.string().min(1),
      year: z
        .number()
        .int()
        .min(year - 25)
        .max(year),
      km: z.number().int().min(0).max(500000),
      owners: z.number().int().min(1).max(5),
      condition: z.enum(["excellent", "good", "fair", "poor"]),
      service: z.enum(["complete", "partial", "none"]),
      insurance: z.enum(["active", "expired"]),
      accident: z.boolean(),
      inspection: z
        .object({
          tyres: z.enum(["good", "worn"]),
          engine: z.enum(["healthy", "repair"]),
          body: z.enum(["clean", "scratched"]),
        })
        .strict()
        .optional(),
    })
    .strict()
    .superRefine((value, ctx) => {
      if (
        !catalog
          .find((b) => b.make === value.make && b.model === value.model)
          ?.variants.some((v) => v.name === value.variant)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["variant"],
          message: "Choose a valid make, model and variant combination.",
        });
      }
    });
}

export function estimate(raw, year = new Date().getFullYear()) {
  const input = inputSchema(year).parse(raw);
  const bike = catalog.find(
    (b) => b.make === input.make && b.model === input.model,
  );
  const basePrice = bike.variants.find((v) => v.name === input.variant).price;
  const age = year - input.year;
  const factors = [];
  let value = basePrice;
  const apply = (key, label, rate, explanation) => {
    const before = value;
    value *= 1 + rate;
    factors.push({
      key,
      label,
      rate,
      amount: Math.round(value) - Math.round(before),
      explanation,
    });
  };
  const retention = age === 0 ? 0.9 : 0.8 * Math.pow(0.9, age - 1);
  apply(
    "age",
    "Age & depreciation",
    retention - 1,
    `${age} year${age === 1 ? "" : "s"} old. Current-year bikes retain 90%; one-year-old bikes retain 80%, then lose 10% of remaining value each year.`,
  );
  const expectedKm = Math.max(1, age) * 8000;
  const mileageRate = Math.max(
    -0.2,
    Math.min(0.05, ((expectedKm - input.km) / 10000) * 0.02),
  );
  apply(
    "mileage",
    "Distance travelled",
    mileageRate,
    `${expectedKm.toLocaleString("en-IN")} km benchmark at 8,000 km/year. Each 10,000 km difference adjusts value by 2%, capped at +5% / −20%.`,
  );
  apply(
    "owners",
    "Ownership history",
    -Math.min(0.2, (input.owners - 1) * 0.05),
    "First owner: no deduction. Each additional owner reduces remaining value by 5%, up to 20%.",
  );
  if (input.inspection) {
    const rate =
      (input.inspection.tyres === "worn" ? -0.04 : 0) +
      (input.inspection.engine === "repair" ? -0.15 : 0) +
      (input.inspection.body === "scratched" ? -0.04 : 0);
    apply(
      "condition",
      "Detailed condition assessment",
      rate,
      "Replaces the general condition adjustment: worn tyres −4%, engine repair −15%, body damage −4%. No duplicate general-condition deduction. Accident deduction separately covers history/resale risk.",
    );
  } else
    apply(
      "condition",
      "Physical condition",
      { excellent: 0.05, good: 0, fair: -0.1, poor: -0.22 }[input.condition],
      "Excellent +5%; good 0%; fair −10%; poor −22%. Based on self-reported cosmetic and mechanical condition.",
    );
  apply(
    "service",
    "Service records",
    { complete: 0.03, partial: 0, none: -0.05 }[input.service],
    "Complete service records add 3%; partial records are neutral; no records deduct 5%.",
  );
  apply(
    "insurance",
    "Insurance status",
    input.insurance === "active" ? 0 : -0.02,
    "Expired insurance deducts 2% as a renewal allowance; active insurance has no premium.",
  );
  apply(
    "accident",
    "Accident history",
    input.accident ? -0.15 : 0,
    "A reported major accident deducts 15%. Structural damage needs a physical inspection.",
  );
  const floor = basePrice * 0.08;
  if (value < floor)
    apply(
      "floor",
      "Minimum residual value",
      floor / value - 1,
      "A floor of 8% of reference price prevents unrealistically small estimates.",
    );
  const fairValue = Math.round(value);
  const uncertainty =
    input.accident ||
    (input.inspection
      ? input.inspection.engine === "repair"
      : input.condition === "poor") ||
    input.service === "none"
      ? 0.15
      : 0.1;
  return {
    input,
    referenceYear: year,
    basePrice,
    age,
    expectedKm,
    factors,
    fairValue,
    range: {
      low: Math.round(value * (1 - uncertainty)),
      high: Math.round(value * (1 + uncertainty)),
    },
    buyingPrice: Math.round(value * 0.9),
    sellingPrice: Math.round(value * 1.05),
    confidence:
      uncertainty === 0.15 ? "Wider estimate range" : "Standard estimate range",
    warnings: [
      ...(input.km > Math.max(1, age) * 30000
        ? [
            "Mileage is unusually high for the registration year. Verify the odometer and usage history.",
          ]
        : []),
      ...(input.accident
        ? [
            "A major accident was reported. Get a structural and mechanical inspection before transacting.",
          ]
        : []),
      ...(age > 15
        ? [
            "Check local registration renewal and vehicle-age restrictions before purchase.",
          ]
        : []),
    ],
    modelVersion: "1.0.0",
    reference: {
      label: "Illustrative ex-showroom replacement reference",
      source: "Curated assignment catalog; not dealer-verified or live",
      date: "2026-12-30",
      variantPrice: basePrice,
    },
  };
}
