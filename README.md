# 🥒 Pega AML BDD Automation (Cucumber + Playwright)

> Enterprise BDD framework using **Cucumber.js** + **Playwright** for Pega AML application.

---

## Architecture

```
Feature Files (Gherkin)     Step Definitions         Page Objects           Pega App
┌─────────────────────┐    ┌──────────────────┐    ┌──────────────────┐    ┌──────────┐
│ Given I am logged in│ →  │ common.steps.ts  │ →  │ login.page.ts    │ →  │          │
│ When I submit the   │    │ onboarding.steps │    │ onboarding.page  │    │  Pega    │
│   onboarding        │    │ maintenance.steps│    │ maintenance.page │    │  Portal  │
│ Then I should see   │    │ sar.steps.ts     │    │ sar-filing.page  │    │          │
│   no errors         │    │ screening.steps  │    │ screening.page   │    │          │
└─────────────────────┘    └──────────────────┘    └──────────────────┘    └──────────┘
         ↑                          ↑                       ↑
    Business writes           Devs/QA write           Handles Pega
    in plain English          the glue code           iframes/waits
```

---

## Project Structure

```
pega-aml-bdd/
│
├── features/                          # 🥒 Gherkin feature files
│   ├── onboarding/
│   │   └── customer-onboarding.feature     # Onboarding scenarios + data tables
│   ├── refresh/
│   │   └── periodic-review.feature         # KYC refresh scenarios
│   ├── maintenance/
│   │   └── address-change.feature          # Maintenance + OFAC screening
│   ├── sar/
│   │   └── sar-filing.feature              # SAR filing with doc strings
│   ├── screening/
│   │   └── ofac-screening.feature          # OFAC screening scenarios
│   ├── smoke/
│   │   └── smoke.feature                   # Quick health check
│   └── sanity/
│       └── sanity.feature                  # Post-deployment sanity
│
├── step-definitions/                  # Step implementations
│   ├── common/
│   │   ├── common.steps.ts                 # Shared: login, nav, forms, validation
│   │   └── smoke.steps.ts                  # Smoke-specific steps
│   ├── onboarding/
│   │   └── onboarding.steps.ts
│   ├── refresh/
│   │   └── refresh.steps.ts
│   ├── maintenance/
│   │   └── maintenance.steps.ts
│   ├── sar/
│   │   └── sar.steps.ts
│   └── screening/
│       └── screening.steps.ts
│
├── src/
│   ├── pages/                         # Page Object Model
│   │   ├── common/
│   │   │   ├── pega-base.page.ts           # Base: iframe, waits, selectors
│   │   │   ├── login.page.ts               # Login / SSO
│   │   │   └── navigation.page.ts          # Portal navigation
│   │   ├── onboarding/
│   │   ├── refresh/
│   │   ├── maintenance/
│   │   ├── sar/
│   │   └── screening/
│   ├── helpers/
│   │   └── pega.helpers.ts            # Pega selectors, waits, iframe handler
│   ├── support/
│   │   ├── world.ts                   # Cucumber World (browser + page objects)
│   │   └── hooks.ts                   # Before/After hooks, screenshots
│   └── config/
│       ├── env.config.ts              # Environment switcher
│       └── environments/              # dev.env, sit.env, uat.env
│
├── cucumber.js                        # Cucumber configuration
├── Jenkinsfile                        # CI/CD pipeline
├── package.json
└── tsconfig.json
```

---

## Quick Start

```bash
npm install
npx playwright install --with-deps chromium
cp .env.example .env       # Edit with your credentials

npm run test:smoke         # Quick health check
npm run test:sanity        # Post-deployment
npm run test:regression    # Full regression
```

## Run by Tag

```bash
npx cucumber-js --tags @smoke
npx cucumber-js --tags "@onboarding and @critical"
npx cucumber-js --tags "@regression and not @screening"
npx cucumber-js --tags @wip                            # Work in progress
```

## Run by Feature File

```bash
npx cucumber-js features/onboarding/
npx cucumber-js features/sar/sar-filing.feature
npx cucumber-js features/maintenance/address-change.feature:15   # Specific line
```

---

## BDD Conventions

### Feature files are written by QA + Business together
Anyone can read them — they're plain English.

### Tags control execution

| Tag | Purpose | Run Command |
|-----|---------|-------------|
| `@smoke` | Quick health check (< 5 min) | `npm run test:smoke` |
| `@sanity` | Post-deployment check (< 15 min) | `npm run test:sanity` |
| `@regression` | Full regression suite | `npm run test:regression` |
| `@critical` | Must-pass for release | `--tags @critical` |
| `@wip` | Work in progress (skip in CI) | `--tags @wip` |
| `@onboarding` | Onboarding flow tests | `npm run test:onboarding` |
| `@auth` | Requires login (auto-handled by hooks) | Automatic |

### Cucumber Gherkin features used

| Feature | Example | File |
|---------|---------|------|
| **DataTable** | Customer details table | `customer-onboarding.feature` |
| **Scenario Outline + Examples** | Data-driven country tests | `customer-onboarding.feature` |
| **Doc Strings** | SAR narrative text block | `sar-filing.feature` |
| **Background** | Shared login + navigation | All features |
| **Tagged hooks** | `@auth` auto-login | `hooks.ts` |

---

## Writing New Tests

### 1. Write the Feature (in plain English)

```gherkin
@my_flow @auth
Feature: My New Flow
  Background:
    Given I am logged into the AML portal
    And I navigate to "Cases" > "My Flow"

  @sanity
  Scenario: Happy path
    When I do something
    Then I should see the expected result
```

### 2. Run to Generate Step Stubs

```bash
npx cucumber-js features/my-flow/ --dry-run
# Cucumber prints undefined step stubs — copy them
```

### 3. Implement Steps

```typescript
When('I do something', async function (this: PegaWorld) {
  await this.pages.navigation.clickButton('Do Something');
});

Then('I should see the expected result', async function (this: PegaWorld) {
  const status = await this.pages.navigation.getCaseStatus();
  expect(status).toContain('Success');
});
```

---

## How the Cucumber World Works

The `PegaWorld` class is Cucumber's shared context:

```
Scenario starts
  → Before hook: launches browser, creates page objects
  → this.pages.login / this.pages.onboarding / etc. available
  → this.store('key', value) — share data between steps
  → this.retrieve('key') — get data from a previous step
  → After hook: screenshot on failure, closes browser
Scenario ends
```

Every step definition gets `this: PegaWorld` — so you have access to all page objects and shared data across steps within the same scenario.
