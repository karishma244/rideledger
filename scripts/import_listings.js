import { readFileSync, writeFileSync, mkdirSync, renameSync } from "node:fs";
import path from "node:path";
import { observationsSchema } from "../server/comparables.js";

const source = process.argv[2];
if (!source || !process.argv.includes("--authorized")) {
  console.error(
    "Usage: node scripts/import_listings.js path/to/feed.json --authorized\nUse only a feed you are authorized to process. See docs/MARKET_DATA.md.",
  );
  process.exit(1);
}
const data = observationsSchema.parse(JSON.parse(readFileSync(source, "utf8")));
const date = new Date(data.observedAt + "T00:00:00Z");
if (date > new Date())
  throw new Error("Observation date cannot be in the future.");
const output = path.resolve(
  process.env.LISTINGS_FILE ||
    path.join(process.env.DATA_DIR || "storage", "listing-observations.json"),
);
mkdirSync(path.dirname(output), { recursive: true });
writeFileSync(output + ".tmp", JSON.stringify(data, null, 2));
renameSync(output + ".tmp", output);
console.log(
  `Validated ${data.rows.length} rows. Wrote ${output}. Set LISTINGS_FILE to this path and restart the server. No collection date was changed.`,
);
