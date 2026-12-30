# Verification record

Verified locally on Windows, Node.js 20.20.2, Python 3.12, Chromium through Playwright.

- `npm test`: 14 tests passed, including pricing arithmetic, bounds, inspection double-count prevention, all catalog variants, JavaScript/sklearn prediction parity, comparable matching, duplicate handling and freshness suppression.
- `npm run build`: production assets built successfully. PDF generation is loaded on demand to avoid putting its library in the initial app bundle.
- `npm run test:e2e`: 13 tests passed. Desktop/mobile three-step and advanced flows, PDF-only downloads, account registration/login/logout, session persistence, authorization isolation, public shares, revocation, comparison, inspection, simulator, historical inference, source observations, city filtering and reduced-motion visibility.
- `npm audit --omit=dev`: zero reported runtime vulnerabilities at the time checked. This is a dependency-advisory check, not a penetration-test certification.
- Desktop/mobile screenshots inspected: no horizontal overflow or clipped primary controls.
- A downloaded one-page PDF was extracted and rendered for visual verification; valuation, breakdown and assumptions are readable.
- Historical model retrained reproducibly; metrics match the checked-in artifact. The model's benefit over the baseline is modest and explicitly documented.

The test database is separate from the local app database. Test accounts and generated artifacts are ignored by Git and excluded from the submission archive.

Public deployment is verified at https://rideledger-2by7.onrender.com using free Render compute and PostgreSQL. Docker image build remains unverified. The hosted app uses Render's canonical HTTPS origin and external PostgreSQL rather than an ephemeral SQLite file.

Latest UI verification: the research study is open on initial load. Shared animated SVG branding, desktop/mobile themed sign-in and registration, password visibility, login-first entry and logout return and keyboard dismissal were verified. Browser concurrency is capped at three to reduce local CPU contention.

Login-first update: anonymous app entry renders the full-page account screen; estimator/catalog/historical/comparable APIs require a server session. Public report tokens render a separate read-only page. Logout returns to sign-in. TXT export was removed and download tests verify .pdf output.

Hosted PostgreSQL smoke verification passed on December 30, 2026: HTTPS health, anonymous access rejected, account creation, Secure HttpOnly session cookie, factor reconciliation, save/reload, public read-only share, revocation, logout/login with retained report, historical prediction, browser sign-in rendering and a downloaded PDF with the correct file signature. Free database expiry is January 29, 2027. No production restart/redeploy persistence simulation was performed; data is stored in the separate PostgreSQL instance.
