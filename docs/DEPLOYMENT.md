# Deploy RideLedger

The repository is ready for a **single Node.js service with persistent SQLite storage**. A public deployment has not been performed. The supplied Render Blueprint uses a paid Starter plan because persistent disks are not available on free web services.

## Render (recommended simplest path)

1. Push the source repository to your GitHub account. Include `data/market-model.json`, `data/model-metrics.json`, `package-lock.json` and the source. Do not commit `.env`, database files, local review credentials, `node_modules`, `dist` or test artifacts.
2. In Render select **New → Blueprint**, connect your repository, and select the supplied `render.yaml`.
3. Review the paid service/disk selection before confirming. The Blueprint creates a Starter Node service and 1 GB disk mounted at `/var/data`.
4. The app uses Render's documented `RENDER_EXTERNAL_URL` automatically for same-origin validation. Set `APP_ORIGIN` only to override this for an exact custom HTTPS domain (no trailing slash).
5. Environment: `NODE_ENV=production`, `DATA_DIR=/var/data`, `NODE_VERSION=22`; Singapore region. Render supplies `PORT`. Build command: `npm ci --include=dev && npm run build`. Start command: `npm start`. Health path: `/api/health`.
6. Open the HTTPS URL, create a reviewer account, estimate/save/share a bike, then log out and sign back in. Redeploy and verify the saved valuation still exists. Login cookies require HTTPS in production.
7. Create a separate reviewer account or run `npm run seed:demo` in the service's runtime shell. Store its generated credentials privately and include those with the assessment's deployed URL. Do not put credentials into the repository.

Only paths under the mounted disk survive a redeploy. Keep `DATA_DIR` pointed at the disk. Run only one service replica. Keep periodic SQLite-consistent backups (the database backup API, not copying a changing WAL database file). Review storage and access before using real customer information.

Official references checked for this setup:

- https://render.com/docs/deploy-node-express-app
- https://render.com/docs/disks

## Docker / another host

The Dockerfile uses Node 22, serves the app on port 4783 by default and stores SQLite under `/data`. Mount a writable persistent volume at `/data`, set `APP_ORIGIN` to your HTTPS public origin, and place the container behind an HTTPS reverse proxy. The volume must be writable by the non-root `node` user.

```sh
docker build -t rideledger .
```

Configure host port mapping, `PORT`, TLS and the persistent volume in your provider's dashboard. Do not use an ephemeral/serverless function host for this SQLite configuration. A managed Postgres migration is needed for horizontally scaled/serverless deployment.

## Environment variables

| Name          | Local default               | Production                     |
| ------------- | --------------------------- | ------------------------------ |
| PORT          | 4783                        | Host-assigned port             |
| DATA_DIR      | `./storage`                 | Persistent writable disk path  |
| NODE_ENV      | unset                       | `production`                   |
| APP_ORIGIN    | request origin              | Exact public HTTPS origin      |
| DEMO_EMAIL    | `reviewer@rideledger.local` | Optional for manual seeding    |
| DEMO_PASSWORD | random generated value      | Optional private seed password |

For local environment files, explicitly use `node --env-file=.env server/index.js`; ordinary `npm start` reads shell/host environment variables, not an `.env` parser.

## Operations and boundaries

- The included observed-listing sample is dated, not a live feed. To supply an authorized provider export, see [MARKET_DATA.md](MARKET_DATA.md), put the validated file on the persistent disk and set `LISTINGS_FILE=/var/data/listing-observations.json`. Stale observations deliberately suppress the median.

- The app trusts one reverse proxy in production; this matches the intended single host proxy setup.
- Sessions are database-backed and expire after seven days; logout revokes the current session.
- Rate limits are in process memory; they reset on restart and are not a distributed abuse-control system.
- Authentication includes registration/login/logout. Email verification, email recovery, social login and MFA are not implemented.
- Historical ML output is deliberately labelled June 2021 data. No new training/download step runs during deployment.
- No automatic demo account is created on startup. Local accounts are not copied to deployment.

Deployment preparation (2026-12-30): compute plan Starter (0.5 CPU, 512 MB) plus 1 GB persistent disk. Published base rates checked: USD 7/month compute and USD 0.25/GB/month disk, excluding tax, workspace fees and excess usage. No paid service is activated merely by validating or planning the Blueprint. User approval of the concrete plan is required before activation.
