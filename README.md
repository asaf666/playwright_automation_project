# Playwright QA Automation Portfolio

A TypeScript Playwright framework for SauceDemo automation coverage. This portfolio repo demonstrates E2E testing, page objects, fixtures, reporting, CI, and test strategy for a demo e-commerce quality suite.

> A polished automation repository focused on user flows, regression coverage, and maintainable Playwright architecture.

## Repository structure

```text
playwright-qa-automation-portfolio/
│
├── tests/
│   ├── e2e/
│   │   ├── login.spec.ts
│   │   ├── login-edge-cases.spec.ts
│   │   ├── products.spec.ts
│   │   ├── products-edge-cases.spec.ts
│   │   ├── cart.spec.ts
│   │   ├── cart-edge-cases.spec.ts
│   │   ├── checkout.spec.ts
│   │   ├── checkout-edge-cases.spec.ts
│   │   ├── security-edge-cases.spec.ts
│   │   └── ux-navigation-edge-cases.spec.ts
│   ├── api/
│   │   ├── login-api.spec.ts
│   │   └── products-api.spec.ts
│   └── accessibility/
│       └── checkout-accessibility.spec.ts
│
├── pages/
│   ├── LoginPage.ts
│   ├── ProductsPage.ts
│   ├── CartPage.ts
│   └── CheckoutPage.ts
│
├── fixtures/
│   ├── test.ts            # Playwright fixtures (page objects + loggedInPage)
│   └── users.ts           # user + checkout test data
├── reporting/
│   ├── dashboard.template.html  # interactive dashboard UI (HTML/CSS/JS)
│   └── generate-dashboard.js    # transforms report.json into the dashboard
├── .github/
│   └── workflows/
│       └── playwright.yml
├── playwright.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

## What is covered

- Login validation and negative testing (invalid, locked-out, empty, case-sensitivity, whitespace)
- Session handling: stay-logged-in on refresh, logout, and **returning customer** (buy → log out → log back in)
- Cart behavior, including persistence across navigation and across a logout/login cycle
- Product sorting (price + name), product details, and image/price integrity checks
- Checkout field validation with **exact per-field error messages** and full order success flow
- Empty-cart checkout (documents a real product defect — see Known defects below)
- Data-validation & security probes (XSS/SQLi inputs, Unicode, HTML-injection handling)
- Accessibility audit for the checkout workflow (axe-core)
- API/request-level checks cross-verified against the UI
- Page Object Model + custom Playwright fixtures (page objects + a pre-authenticated `loggedInPage`)
- Playwright HTML report, a custom interactive dashboard, and CI configuration

The suite runs across **Chromium, Firefox, and WebKit** (≈75 tests per browser).

## Getting started

```bash
npm install
npx playwright install --with-deps
npm test
```

## Test commands

- `npm test` — run the full suite
- `npm run test:smoke` — run smoke tests only
- `npm run test:regression` — run regression tests only
- `npm run test:headed` — run tests in headed mode
- `npm run test:report` — open the Playwright HTML report
- `npm run dashboard` — run the suite, then build the interactive dashboard
- `npm run report:dashboard` — rebuild the dashboard from the latest `report.json`
- `npm run codegen` — launch codegen against SauceDemo

## Interactive dashboard report

In addition to Playwright's built-in HTML report, the suite produces a custom,
self-contained dashboard (`playwright-dashboard.html`) with three tabs:

- **Summary** — results donut, totals (passed/failed/skipped/flaky), run timing, and a results-by-tag table
- **Test Cases** — searchable, status-filterable list with a per-test detail pane (error message, code frame, attachments)
- **Errors** — failures grouped by message with the affected tests

The config writes a machine-readable `report.json` (Playwright `json` reporter);
[`reporting/generate-dashboard.js`](reporting/generate-dashboard.js) transforms it into the dashboard using
[`reporting/dashboard.template.html`](reporting/dashboard.template.html). A project selector filters the view per browser.

![Dashboard — Summary](docs/dashboard-summary.png)

<details>
<summary>More dashboard views (Test Cases &amp; Errors)</summary>

**Test Cases** — searchable list with a per-test detail pane (error, code frame, clickable attachments):

![Dashboard — Test Cases](docs/dashboard-testcases.png)

**Errors** — failures grouped by message with the affected tests:

![Dashboard — Errors](docs/dashboard-errors.png)

</details>

## Known defects (intentionally failing tests)

This suite treats genuine product bugs as **red tests**, not hidden ones — so `npm test`
(and CI) will exit non-zero by design until the underlying app is fixed.

- **TC-CHECKOUT-015** — SauceDemo lets you complete an order with an **empty cart**. The test
  asserts the correct behavior (checkout should be blocked), so it fails on purpose to surface
  the defect. It appears as a failure on all three browsers and is grouped under the dashboard's
  **Errors** tab with screenshot/video/trace attachments.

All other tests pass. A green run would mean this defect was fixed upstream.

## Risk-based test strategy

Main business risks covered:

- User cannot log in successfully
- Product sorting displays incorrect order
- Cart does not reflect item selection
- Checkout allows incomplete customer data
- Order confirmation is not displayed

## CI / GitHub Actions

A GitHub Actions workflow ([`.github/workflows/playwright.yml`](.github/workflows/playwright.yml))
runs the full suite on every push and pull request to `main`/`master`:

[![Playwright Tests](https://github.com/asaf666/playwright_automation_project/actions/workflows/playwright.yml/badge.svg)](https://github.com/asaf666/playwright_automation_project/actions/workflows/playwright.yml)

> Note: the badge reports **failing** while `TC-CHECKOUT-015` documents the open empty-cart
> defect (see [Known defects](#known-defects-intentionally-failing-tests)). It turns green
> automatically once the defect is fixed upstream — or quarantine that one test from the
> gating run if you prefer a green badge.

The suite also includes API coverage with smoke/regression tagging and a request-based assertion that UI product counts align with bundle product data.

## Notes

This project uses SauceDemo because it is stable, publicly available, and designed for automation training. It avoids production site instability and supports reliable interview-ready demos.
