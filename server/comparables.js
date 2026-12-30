import { readFileSync } from "node:fs";
import { z } from "zod";

export const observationsSchema = z
  .object({
    sourceName: z.string().min(1).max(100),
    sourceUrl: z
      .string()
      .url()
      .refine(
        (value) => value.startsWith("https://"),
        "Source URL must use HTTPS",
      ),
    observedAt: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .refine(
        (value) => !Number.isNaN(Date.parse(value)),
        "Invalid observation date",
      ),
    scope: z.string().min(20).max(2000),
    rows: z
      .array(
        z
          .object({
            id: z.string().min(1).max(100),
            make: z.string().min(1).max(60),
            model: z.string().min(1).max(100),
            year: z.number().int().min(1980).max(2100),
            yearType: z.enum(["manufacture", "registration"]),
            km: z.number().int().min(0).max(500000),
            owners: z.number().int().min(1).max(5),
            price: z.number().int().min(5000).max(2000000),
            city: z.string().max(80).nullable(),
          })
          .strict(),
      )
      .max(10000),
  })
  .strict();
const defaultPath = new URL(
  "../data/listing-observations.json",
  import.meta.url,
);
const querySchema = z
  .object({
    make: z.string().max(60),
    model: z.string().max(100),
    year: z.number().int().min(1980).max(2100),
    km: z.number().int().min(0).max(500000),
    owners: z.number().int().min(1).max(5),
    city: z.string().max(80).optional(),
  })
  .strict();

export function compareObservations(raw, data, now = new Date()) {
  const input = querySchema.parse(raw);
  const dataset = observationsSchema.parse(data);
  const daysOld = Math.floor(
    (now - new Date(dataset.observedAt + "T00:00:00Z")) / 86400000,
  );
  if (daysOld < 0) throw new Error("The observation date is in the future.");
  const seen = new Set();
  const matches = dataset.rows
    .filter((row) => {
      const fingerprint = [
        row.make,
        row.model,
        row.year,
        row.km,
        row.owners,
        row.price,
        row.city,
      ]
        .join("|")
        .toLowerCase();
      if (seen.has(fingerprint)) return false;
      seen.add(fingerprint);
      return (
        row.make === input.make &&
        row.model === input.model &&
        Math.abs(row.year - input.year) <= 1 &&
        Math.abs(row.km - input.km) <= 15000 &&
        row.owners === input.owners &&
        (!input.city || row.city?.toLowerCase() === input.city.toLowerCase())
      );
    })
    .sort(
      (a, b) =>
        Math.abs(a.year - input.year) * 15000 +
        Math.abs(a.km - input.km) -
        (Math.abs(b.year - input.year) * 15000 + Math.abs(b.km - input.km)),
    )
    .slice(0, 12);
  const sorted = matches.map((x) => x.price).sort((a, b) => a - b);
  const enough = matches.length >= 3 && daysOld <= 30;
  const middle = Math.floor(sorted.length / 2);
  const median = enough
    ? sorted.length % 2
      ? sorted[middle]
      : Math.round((sorted[middle - 1] + sorted[middle]) / 2)
    : null;
  return {
    sourceName: dataset.sourceName,
    sourceUrl: dataset.sourceUrl,
    observedAt: dataset.observedAt,
    scope: dataset.scope,
    count: matches.length,
    daysOld,
    status:
      daysOld > 30
        ? "stale"
        : matches.length < 3
          ? "insufficient"
          : "observed-sample",
    median,
    range: enough ? { low: sorted[0], high: sorted.at(-1) } : null,
    matches,
    rules:
      "Exact make/model and owner count; year within ±1; kilometres within ±15,000. A city filter excludes rows with unknown cities. At least three matches and observations no older than 30 days are required for a sample median.",
    limitations:
      "Observed advertised prices only. No verified sale price, availability, variant match or listing creation date. Manufacture year may differ from your registration year. A sample median is not a market prediction and does not change your rule-based valuation.",
  };
}
export function comparableListings(input) {
  // Operator-controlled file only; no user-supplied URL or runtime scraping.
  const data = JSON.parse(
    readFileSync(process.env.LISTINGS_FILE || defaultPath, "utf8"),
  );
  return compareObservations(input, data);
}
