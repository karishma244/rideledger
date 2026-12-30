# Historical model card

## Intended use

An educational historical listing-price benchmark alongside the explainable assignment estimator. **Not a current market prediction or verified transaction-price model.** No forecast of future prices is made.

## Data and reuse

- Publisher: Sai Saathvik Domala.
- Original source: https://www.kaggle.com/datasets/saisaathvik/used-bikes-prices-in-india
- Direct publisher download: https://www.kaggle.com/api/v1/datasets/download/saisaathvik/used-bikes-prices-in-india
- Publisher-declared license: **CC0: Public Domain**.
- Snapshot/version: version 1, updated June 1, 2021. Downloaded December 30, 2026.
- Origin: scraped Droom marketplace listings. Completed transactions and prices actually paid are not identified.
- Columns: bike_name, price, city, kms_driven, owner, age, power, brand. `power` actually contains engine displacement in cc and is not treated as horsepower.
- No personal/contact columns are included. No authenticated marketplace scraping was performed by this app.
- 32,648 raw rows; 25,324 exact duplicate rows removed; 7,301 records remain after validity filtering.

## Preparation and split

Exact full-row deduplication occurs **before** splitting. Filter price INR 5,000-2,000,000, age 1-25 years, km 0-500,000 and recognized owner labels. Split with seed 42: train 5,110 / calibration 1,095 / test 1,096 (70/15/15). Test and calibration are not used to fit coefficients. No listing timestamp/ID exists, so nonidentical repeated vehicles cannot reliably be grouped and temporal validation is unavailable. Remaining near-duplicate leakage is possible.

## Model

Ridge regression on log(price), alpha 2, lsqr solver. Standardized age, log1p(km/1000), and owners; one-hot bike identity and city; unknown categories ignored during offline evaluation. Runtime accepts only supported trained model names and known cities. 113 model names have at least 10 training examples; UI offers the 30 most frequent cities. Models absent from the archive are rejected rather than guessed.

The log prediction is an intercept plus feature contributions; exponentiation makes multiplicative contributions explainable in the UI. Exponentiated log predictions approximate conditional medians, not bias-corrected mean prices. Contributions are associations and should not be read as causal effects.

## Held-out results

| Metric                               |      Value |
| ------------------------------------ | ---------: |
| Mean absolute error                  | INR 23,369 |
| Median absolute error                |  INR 6,153 |
| R-squared (raw price)                |     0.4408 |
| Training model-median baseline MAE   | INR 23,508 |
| Historical interval coverage on test |     88.14% |

Model improvement over the per-bike training-median baseline is modest. Expensive bikes/outliers increase MAE. No claim of high-accuracy production valuation is made. Showing a baseline helps prevent a misleading accuracy percentage.

Intervals use the calibration-set quantile of absolute log residuals, targeting 90% historical marginal coverage with a finite-sample quantile. The untouched test coverage is 88.14%, not 90% by guarantee for each model/city. Intervals do not account for 2021-to-present market shifts, and are not transferable to current prices.

## Limitations

2021 snapshot, unknown listing capture dates, marketplace selection bias, self-reported data, dominant first-owner samples, sparse models/cities and unresolved near duplicates. Age directly means age at historical listing; no registration year is fabricated from today's date. Variant, condition, insurance, accident history and servicing are absent from training. Those remain explicit rules in the separate main estimator. No inflation multiplier or speculative market update is applied.

## Reproducibility

Artifact training environment: Python 3.12, NumPy 2.1.2, pandas 2.2.3 and scikit-learn 1.5.2 (pinned in `requirements-training.txt`). JavaScript inference is checked against exported sklearn held-out predictions.

`scripts/download_data.py` downloads the original public ZIP; `scripts/train_model.py` cleans, trains and exports JSON. `data/model-metrics.json` records row counts, metrics, split and CSV SHA-256. Node inference reads `data/market-model.json`; no Python server or API key is required at runtime. Re-training requires Python and `requirements-training.txt`.
