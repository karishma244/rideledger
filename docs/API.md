# API reference

`POST /api/comparables` accepts `{make,model,year,km,owners,city?}` and returns dated source observations, matching rules, provenance and limitations. `status` is `observed-sample`, `insufficient` or `stale`; insufficient/stale data returns a null median/range. Unknown-city rows never match an explicit city. A missing/invalid source file returns 503 without affecting the pricing engine. See MARKET_DATA.md for exact scope and import format.

JSON API, same-origin. All API responses are no-store. Request JSON limit 16 KB. Default request limit 120 per minute/IP; login/register share a 20 attempts/15 minutes limiter. Cross-site mutation requests are rejected using Origin and Fetch Metadata checks; browser sessions use HttpOnly SameSite=Strict cookies (Secure in production).

## Public and authenticated endpoints

- `GET /api/health` -> `{ status: "ok", modelVersion: "1.0.0" }`
- `GET /api/catalog` -> `{ bikes, currentYear }`
- `POST /api/estimates` -> heuristic valuation
- `GET /api/market` -> model metadata, supported models/cities, rows and metrics
- `POST /api/market/predict` -> historical model output
- `GET /api/shared/:token` -> `{ estimate }`, public snapshot without account identity

Only health, auth endpoints and token-based shared reports are public. Catalog, estimates, historical market endpoints and comparables require a valid session; unauthenticated requests return 401.

Heuristic request:

```json
{
  "make": "Royal Enfield",
  "model": "Classic 350",
  "variant": "Halcyon",
  "year": 2023,
  "km": 24000,
  "owners": 1,
  "condition": "good",
  "service": "complete",
  "insurance": "active",
  "accident": false
}
```

Optional `inspection`: `{ "tyres": "good"|"worn", "engine": "healthy"|"repair", "body": "clean"|"scratched" }`. It replaces the generic condition adjustment. `year` must be within 25 years of the current server year. Schema rejects unknown fields and incompatible MMV combinations.

Response: `input`, `referenceYear`, `basePrice`, `age`, `expectedKm`, `factors`, `fairValue`, `range`, `buyingPrice`, `sellingPrice`, `confidence`, `warnings`, `modelVersion`, `reference`. Each factor has `key`, `label`, signed `amount`, fractional `rate` and `explanation`.

Historical request:

```json
{
  "model": "Royal Enfield Classic 350cc",
  "city": "Delhi",
  "age": 4,
  "km": 24000,
  "owners": 1
}
```

Response: `prediction`, `range`, `baseline`, multiplicative `contributions`, `trainingExamples`, `snapshot`, `version`, `metrics`, `warnings`, `input`. Only supported historical models/known cities are accepted. Age 1-25, km 0-500,000, owners 1-4.

## Authentication

- `POST /api/auth/register` body `{ name, email, password }` -> 201 `{ user }`, sets session cookie
- `POST /api/auth/login` body `{ email, password }` -> `{ user }`, sets/rotates cookie
- `GET /api/auth/me` -> `{ user: {id,name,email} | null }`
- `POST /api/auth/logout` body `{}` -> `{ ok: true }`, revokes current session

Name 2-60 characters, valid email up to 254, password 8-128 characters. Passwords use salted Node scrypt (`N=16384,r=8,p=5`); raw passwords are not stored. Raw session tokens are only in cookies; SHA-256 token digests are stored in the configured database. SQL uses bound parameters. Responses never return password hashes.

## Account estimates (session required)

- `GET /api/saved` -> `{ estimates }` (up to 100)
- `POST /api/saved` body is the heuristic input -> 201 `{ estimate }`; prices recomputed server-side
- `DELETE /api/saved/:id` -> `{ ok: true }`
- `POST /api/saved/:id/share` body `{}` -> `{ token, path }`; existing share token is reused
- `DELETE /api/saved/:id/share` -> `{ ok: true }`; immediately revokes link

Owner ID comes from the session, never from supplied JSON. Saved account prices are historical snapshots, not silently recalculated on load. Deleting a saved estimate also invalidates its share link. Sharing exposes bike details/pricing to anyone who holds the link, but excludes user identifiers/email. The UI discloses this scope.

## Errors

`400` malformed JSON; `401` missing/invalid login; `403` cross-site mutation; `404` missing/not-owned report; `409` duplicate email or account save limit; `413` oversized body; `422` invalid pricing/registration fields; `429` request limit; `500` unexpected error. Pricing validation also returns `fields: [{field,message}]`. Other errors use `{ error }`.

Storage supports PostgreSQL via DATABASE_URL, with SQLite fallback locally. All database access is awaited and parameterized; public API shapes are the same on both backends.
