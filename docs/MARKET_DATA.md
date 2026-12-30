# Market evidence and data refresh

RideLedger has three explicitly separate outputs:

1. **Rule-based valuation**: illustrative replacement references plus transparent depreciation/condition rules. This remains the main assessment output.
2. **Source observations**: a small, manually reviewed factual sample from the official Royal Enfield Reown page, observed 2026-12-30. This is not a continuously updated feed, licensed bulk data, verified stock or proof of listing creation dates.
3. **Historical model**: trained June 2021 listing-price benchmark. This is not current price prediction.

## Included observed sample

Source: https://www.royalenfield.com/in/en/reown/buy/

Twelve observations were transcribed as factual make/model, manufacture year, odometer, owner count and advertised price values. No seller identities/contact information, images, descriptions or full source page copies are stored. The extracted page did not reliably supply per-listing city, unique listing URL, publication date or availability and also displayed a server error message. The product preserves these limits and links to the source collection page rather than inventing individual links. No claim is made that this sample is representative of all regions or verified current stock.

A current observation date means when this source was read, **not** when an advertisement was published. Availability must be verified at the original source. Publicly visible facts do not imply permission for future bulk automated collection. No recurring scraper is configured.

## Comparable matching

Exact make/model and owner count, year within +/-1 and odometer within +/-15,000 km. Optional city matching excludes rows whose city is unknown. Manufacture year is labelled and may differ from the user's registration year. Exact duplicate facts are removed even if IDs differ. The nearest 12 matching observations are shown. Their unweighted median and min/max spread are only shown with at least 3 matches and observation age no more than 30 days. The spread is descriptive, not a confidence interval. The sample median does not replace or modify the rule-based valuation.

Try Hunter 350, registration 2023, 24,000 km, first owner without city filtering to explore the included observed sample. Try a city or an unsupported model to see the deliberate insufficient-data state. This small sample cannot support a credible new model training run, a national market index or city-specific forecasts.

## Bring an authorized fresh feed

Obtain a dataset/API export you are authorized to use with dates, source provenance, stable IDs and relevant bike fields. Collect actual advertised prices, not generated/synthetic values; for sale-price training, obtain verified completed transaction prices. Do not relabel historical data with today's date.

Export the following JSON shape (the CLI validates it):

```json
{
  "sourceName": "Your authorized provider",
  "sourceUrl": "https://provider.example/bikes",
  "observedAt": "2026-12-30",
  "scope": "Describe provider rights, coverage, date semantics and known limitations.",
  "rows": [
    {
      "id": "provider-stable-id",
      "make": "Royal Enfield",
      "model": "Hunter 350",
      "year": 2023,
      "yearType": "registration",
      "km": 24000,
      "owners": 1,
      "price": 150000,
      "city": "Delhi"
    }
  ]
}
```

The example values above document a schema and are not included as market evidence. Dates are examples; use the actual date of your observations.

```sh
npm run listings:import -- path/to/authorized-feed.json --authorized
```

Default output: `storage/listing-observations.json`. Set `LISTINGS_FILE` to the printed absolute path (or a correct relative path), then restart. In production put the file on the persistent disk, e.g. `/var/data/listing-observations.json`. The API reads the configured file for each request; later validated imports to that path are visible without restart. Import writes atomically, preserves the supplied dates, rejects invalid rows and future dates, and does not fetch a user-supplied URL. No secret provider keys go in frontend code.

Malformed/missing files cause a source-unavailable response; stale records suppress the median. The heuristic estimator and historical model continue independently. There is no button that pretends to fetch live data without a configured provider.

## What remains for genuine current-market prediction

A permitted, maintained fresh feed with reliable city, variant, dated availability and sufficient coverage; provider integration/refresh scheduling; near-duplicate vehicle resolution; temporal validation; comparison to a matched-listing baseline; drift evaluation and retraining. These are data dependencies, not solved by importing an existing pretrained model. No such feed or commercial API credentials have been supplied, so fully live pricing is not claimed.
