# RideLedger

An explainable used-bike valuation app, built for a software engineering internship assessment. Editorial ivory/espresso/terracotta design, a three-step worksheet and a readable valuation ledger.

## Run locally

Node.js 22 LTS recommended. No API key or Python server is required at runtime.

```sh
npm ci
npm run build
npm start
```

Open **http://localhost:4783**. Express serves the compiled React app and JSON API. SQLite is automatically created under `storage/`. Development: `npm run dev`, then http://localhost:5173.

`npm start` reads shell/host environment variables. To explicitly load an environment file: copy `.env.example` to `.env`, then use `node --env-file=.env server/index.js`. Keep production mode unset for local HTTP; production session cookies require HTTPS.

## What works

- Three-step **Bike → History → Review** worksheet with model/variant selection and strict backend validation.
- Factor-by-factor pricing, dealer buying and suggested listing prices, ranges and warnings.
- General condition or detailed tyres/engine/body assessment without duplicate condition deductions.
- Separate what-if simulator, saved-estimate comparison and PDF-only reports.
- Registration, login/logout, salted password hashes and database-backed sessions.
- Login-first entry, private database saves and revocable public read-only report links.
- A dated source-observation panel, matching rules, duplicate removal, source links and honest insufficient-evidence states.
- Real historical model: 113 supported bike names, city/age/km/owners, visible held-out metrics and limitations.
- Keyboard support, reduced-motion preference, restrained transitions and desktop/mobile layouts.
- Render Blueprint, Dockerfile and deployment guide with persistent database storage.

## Understand the three price paths

| Output                    | Basis                                                                            | Scope                                                                                             |
| ------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Main valuation            | Transparent rules and illustrative replacement references                        | Indicative assessment model; not verified live prices                                             |
| Observed listing evidence | Twelve factual observations from the official Reown source page, read 2026-12-30 | Small sample; creation date, city, availability and individual links unavailable; not a live feed |
| Historical study          | Real June 2021 listing dataset and trained Ridge regression                      | Historical benchmark; not a current-market prediction                                             |

These are kept separate. The app does not invent a live market uplift. Comparable observations require at least three matches no older than 30 days to show a descriptive sample median; stale/insufficient data withholds the figure. An optional city filter excludes unknown-city observations. The 2021 Research Archive is open by default and can be collapsed. Sign-in and registration use the same editorial theme, with a desktop split layout and compact mobile form.

## Review account

Register in the app, or generate a separate local review account:

```sh
npm run seed:demo
```

The command prints a generated password once; existing accounts are not changed. Optional `DEMO_EMAIL`/`DEMO_PASSWORD` shell environment variables control seeding. Credentials and local database files must not be committed or included in the source submission.

## Tests

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Unit tests cover price arithmetic, bounds, inspection, inference parity, comparable matching, duplicates and freshness. Browser/API tests use a separate port 4790 and `test-storage/` database. They exercise the three steps, reset, desktop/mobile, accounts, sharing, PDF, simulator, comparison and historical exploration.

## Refresh source observations

Obtain a feed you are authorized to process, then follow [MARKET_DATA.md](docs/MARKET_DATA.md):

```sh
npm run listings:import -- path/to/authorized-feed.json --authorized
```

Set `LISTINGS_FILE` to the printed output path. The CLI validates rows/dates and writes atomically; it does not scrape or fake collection dates. No ongoing provider connection is configured.

## Reproduce historical training (optional)

```sh
python -m pip install -r requirements-training.txt
npm run model:download
npm run model:train
```

The original publisher-declared CC0 CSV is included in `data/raw/Used_Bikes.csv`. Python only trains/exports the artifact; Node loads the exported JSON. Exact duplicates are removed before the 70/15/15 train/calibration/test split. See the model card for the modest improvement over the simple baseline and full limitations.

## Documentation

- [Pricing logic and assumptions](docs/PRICING.md)
- [Historical model card](docs/MODEL_CARD.md)
- [Observed market evidence and feed import](docs/MARKET_DATA.md)
- [API](docs/API.md)
- [Deployment guide](docs/DEPLOYMENT.md)
- [Assessment handoff](docs/SUBMISSION.md)
- [Verification record](docs/VALIDATION.md)

## Deployment

Use **Render → New → Blueprint**, connect your GitHub repository and use `render.yaml`. This version uses one Node service with a persistent SQLite disk. The Blueprint selects a **paid Starter** service and a 1 GB persistent disk. Set exact HTTPS `APP_ORIGIN`, `NODE_ENV=production` and persistent `DATA_DIR=/var/data`. Build: `npm ci && npm run build`; start: `npm start`; health: `/api/health`.

A public deployment has not been performed. Free ephemeral filesystem hosting will not preserve accounts/saves for this SQLite architecture. Keep one service instance; managed Postgres is the upgrade path for serverless/multiple replicas. Docker configuration is included but its image build has not been executed locally.

## Source layout

```text
src/main.jsx          Estimator worksheet and account integration
src/advanced.jsx      Auth, scenarios, comparison, PDF, historical study
src/comparables.jsx   Observed-listing evidence UI
src/editorial.css     Final editorial product styling
server/pricing.js     Pure validated pricing engine
server/market.js      Exported Ridge inference
server/comparables.js Matching, freshness and source validation
server/auth.js        Passwords and sessions
server/database.js    SQLite schema
server/saved.js       Account reports and public shares
server/index.js       HTTP API and production static hosting
scripts/              Training, feed import, seeding, source packaging
data/                 Original CSV, trained artifacts, dated observations
tests/                Unit and browser/API tests
docs/                 Submission and technical notes
```

Email verification, password-recovery email, social login and MFA are outside this assessment. No existing current-market API credentials have been supplied. Accounts and shares are functional locally and use the database; deployment is the remaining user action.

## Login-first access

The first screen is sign-in / create-account. After successful authentication the estimator opens. Logout returns to sign-in. Catalog, calculation, comparable evidence and historical APIs require a session. Shared report links remain public read-only views and do not expose the estimator. Reports download only as PDF; there is no TXT report option. Automated browser tests run with NODE_ENV=test and higher per-IP limits for isolated fixture traffic; ordinary local/production request limits are unchanged.
