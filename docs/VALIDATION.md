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

Public deployment and Docker image build have not been executed. Hosting/TLS, persistent disk and exact `APP_ORIGIN` must be configured during deployment. See DEPLOYMENT.md. Authenticated reviewer accounts can be registered normally or generated with `npm run seed:demo` in the target runtime.

Latest UI verification: the research study is open on initial load. Shared animated SVG branding, desktop/mobile themed sign-in and registration, password visibility, login-first entry and logout return and keyboard dismissal were verified. Browser concurrency is capped at three to reduce local CPU contention.

Login-first update: anonymous app entry renders the full-page account screen; estimator/catalog/historical/comparable APIs require a server session. Public report tokens render a separate read-only page. Logout returns to sign-in. TXT export was removed and download tests verify .pdf output.
