# Assessment handoff

The product is branded **RideLedger**. Follow the Bike → History → Review worksheet to calculate a valuation. The main interface is a worksheet and valuation ledger; historical ML lives in the Research Archive (open by default). A separate dated source-observation panel explains its limits and withholds unsupported market figures. See MARKET_DATA.md: no live marketplace API is configured or claimed.

## What to review

This project implements the requested used-bike estimator, with an explainable pricing engine, MMV/registration/km/ownership factors, additional condition/maintenance/insurance/accident factors, field validation and documented assumptions. Buying price, fair value and listing price are separate and clearly labelled.

Added features support the original problem: detailed assessment, simulator, comparison, PDF export, account persistence and shareable reports. A real historical listing dataset powers a separately labelled, evaluated ML explorer. A Pinterest-inspired editorial theme uses ivory, espresso and terracotta with responsive, motion-sensitive interactions.

## Start the review

1. Run `npm ci`, `npm run build`, `npm start`.
2. Open http://localhost:4783.
3. Continue from Bike to History, then Review and estimate the prefilled Classic 350. Open the factor details and reference-price source.
4. Change service/condition in the what-if panel; observe the separate scenario without replacing the original.
5. Try optional detailed assessment. Notice general condition is no longer deducted twice.
6. Save two different bikes and open Saved → Compare. Export PDF.
7. Register an account; save a valuation, log out/in and verify persistence. Share it, open its link, then revoke the link from Saved.
8. Explore the Data Notebook. Read its historical label, model metrics and limitations before interpreting predictions.

## Requirements mapping

| Assessment requirement              | Implementation                                                                   |
| ----------------------------------- | -------------------------------------------------------------------------------- |
| Pricing engine / buying and selling | `server/pricing.js`                                                              |
| MMV, year, km, owners               | Cascading UI and strict API schema                                               |
| Additional meaningful factors       | Service, insurance, accident, condition inspection                               |
| Explainable model                   | Sequential factor breakdown and published assumptions                            |
| Validation / edge cases             | MMV checking, integer bounds, residual floor, warnings                           |
| API design                          | Session-protected calculation/account routes plus public read-only token reports |
| Readable code                       | Separate pricing, historical inference, auth, database and saved-report modules  |
| Setup instructions                  | README                                                                           |
| Pricing write-up and trade-offs     | PRICING.md, MODEL_CARD.md                                                        |
| Deployment setup                    | render.yaml, Dockerfile, DEPLOYMENT.md                                           |
| URL and test credentials            | To be supplied after user deployment; local reviewer registration/seeding works  |

## Scope honesty

No public deployment URL is claimed. Current catalog prices are illustrative, not live scraped dealer prices. Historical data is June 2021 and cannot establish current sale prices. Model gain over a simple baseline is modest; metrics are reported rather than an invented accuracy percentage. Authentication is functional; email delivery/recovery/MFA are outside this assessment scope.

## Delivering the submission

Submit source repository, deployed HTTPS URL, separately shared reviewer credentials, and README plus docs. Keep SQLite files, environment secrets, reviewer passwords and test artifacts out of the source submission. The historical original CSV is included under the publisher-declared CC0 license, with attribution and source links in the model card.

The default screen is now full-page login/signup. Register or sign in before reviewing the estimator. Logout returns to login. PDF is the only report download format. Shared links expose read-only snapshots without estimator access.
