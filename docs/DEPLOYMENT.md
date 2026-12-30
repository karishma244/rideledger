# Deploy RideLedger on Render's free tier

The current `render.yaml` creates **one free Node web service and one free PostgreSQL database**, both in Singapore. There is no paid compute plan or attached disk. The database URL is wired through Render's `fromDatabase` secret reference, not committed as a credential.

## Important free-tier limits

- Free Render PostgreSQL expires **30 days after creation**. After expiry it is inaccessible unless upgraded; Render documents a 14-day grace period before deletion. No automatic paid upgrade is configured.
- Free web services sleep after inactivity, so the first request can take longer while the service wakes.
- Free web hours, outbound bandwidth and build minutes are shared with other services in the workspace. Use within included limits; if a payment method is present, excess bandwidth/build usage can be billed under Render's workspace policy. No paid resource will be provisioned by this Blueprint.
- This is suitable for a time-limited assessment demo, not a promise of permanent free hosting. Export/migrate the database before expiry if the project must stay available longer.

Official limits: https://render.com/docs/free

## Deploy from GitHub

1. Push this repository to GitHub (source: https://github.com/karishma244/rideledger).
2. In Render choose **New → Blueprint**, connect the repository, select `main` and `render.yaml`.
3. Review that **both resource plans are free** and the region is Singapore. There should be no persistent-disk or paid-plan charge in the resource plan.
4. Apply the plan. The web build command is `npm ci --include=dev && npm run build`; start command is `npm start`; health path is `/api/health`.
5. Render injects `DATABASE_URL` from the free database and `RENDER_EXTERNAL_URL` for the app origin. The app creates its tables at runtime, and stores accounts, sessions and reports in PostgreSQL.
6. Wait until the web deployment is Live and the health endpoint returns `status: ok`.
7. Register an account through the hosted app. Verify login/logout, estimate/save/reload, PDF download, comparison and a public read-only share.
8. Supply the hosted HTTPS URL and separate reviewer credentials with the assignment. Local SQLite accounts are not automatically copied to the hosted database.

For a custom domain, set `APP_ORIGIN` to the exact HTTPS origin. Otherwise the documented `RENDER_EXTERNAL_URL` is used automatically. Production cookies require HTTPS.

## Local development stays simple

Without `DATABASE_URL`, the app keeps using the existing SQLite database under `storage/`. Existing local accounts remain available. To use PostgreSQL locally instead, set `DATABASE_URL` to a provider-authorized connection string. Use TLS for an external connection according to the provider's instructions; never commit a real connection string.

## Environment variables

| Name          | Local default          | Free Render deployment                       |
| ------------- | ---------------------- | -------------------------------------------- |
| PORT          | 4783                   | Supplied by Render                           |
| DATABASE_URL  | unset; SQLite fallback | Secret reference to Render PostgreSQL        |
| DATA_DIR      | `./storage`            | Not used for account data in PostgreSQL mode |
| NODE_ENV      | unset                  | `production`                                 |
| NODE_VERSION  | Installed version      | 22                                           |
| APP_ORIGIN    | request origin         | Optional custom-domain override              |
| LISTINGS_FILE | shipped dated sample   | Optional authorized observation export       |

A local `.env` is only loaded when explicitly starting with `node --env-file=.env server/index.js`. Do not store secrets in the public source repository.

## Data notes

Historical ML coefficients and the dated observation sample ship as read-only source artifacts. Account persistence uses PostgreSQL when configured; it never relies on a free web service's ephemeral filesystem. The application-side PostgreSQL pool is limited to five clients and uses bound parameters. SQLite remains the local fallback; dates are normalized across both backends.

No browser session or local SQLite file is uploaded to production. Create fresh deployed accounts. Back up/migrate production data before the free PostgreSQL expiry. The default Blueprint does not enable paid managed backups or paid storage.

## Docker / another host

The Dockerfile remains available. Configure `DATABASE_URL` for external PostgreSQL, or explicitly attach a persistent volume at `/data` for SQLite. A volume may have its own provider cost. The Docker image build has not been verified locally. Use Node 22, HTTPS, a proper origin and a persistent database for any production host.

## Operations and boundaries

- The app trusts one reverse proxy in production.
- Sessions expire after seven days; logout revokes the current session.
- Request limits are process-local and reset on restart.
- Registration/login/logout work; email verification, email password recovery and MFA are outside this assessment.
- The 2021 model and dated observations are not live-market forecasts.
- No new model training runs during deployment.
- Avoid placing fresh private feed exports on the ephemeral filesystem without a durable external source.

## Current assessment deployment

- URL: https://rideledger-2by7.onrender.com
- Render web plan: free; region: Singapore
- PostgreSQL plan: free; expires January 29, 2027
- Source commit used for verified deployment: `6c27ad64aebd9667723f2b00e0a3db328134fd42`
- Runtime verified with real PostgreSQL-backed authentication, saved reports and browser PDF download.
- Reviewer credentials are separate from source. This repository contains no live database connection URL or password.
