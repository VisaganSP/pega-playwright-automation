# Cucumber + Playwright Tutorial
## For Appium Developers Moving to Web Automation

---

## Part 1: The Big Picture — What You Already Know

You know Appium. Good news: **80% of the concepts are identical**. Here's the mapping:

```
APPIUM (what you know)              PLAYWRIGHT (what's new)
────────────────────────            ──────────────────────────
Appium Server                   →   Playwright (no server needed!)
Android Driver / iOS Driver     →   Browser (Chromium / Firefox / Edge)
Activity / Screen               →   Page (web page)
AppiumDriver instance           →   Page instance
findElement(By.id("..."))       →   page.locator('#...')
findElement(By.xpath("..."))    →   page.locator('xpath=...')
findElement(By.accessibilityId)→   page.getByRole() / page.getByLabel()
element.click()                 →   locator.click()
element.sendKeys("text")        →   locator.fill("text")
WebDriverWait                   →   Auto-waiting (built-in!)
Page Object Model               →   Page Object Model (same concept!)
TestNG / JUnit                  →   Cucumber (BDD layer on top)
```

**The biggest difference:** Playwright has **auto-waiting built in**. In Appium, you write explicit waits everywhere. In Playwright, when you say `locator.click()`, it automatically waits for the element to be visible, enabled, and stable before clicking. This alone eliminates 50%+ of flaky test issues.

---

## Part 2: What is Cucumber? (The BDD Layer)

In Appium, you probably write tests like this (Java/TestNG):

```java
@Test
public void testLogin() {
    driver.findElement(By.id("username")).sendKeys("john");
    driver.findElement(By.id("password")).sendKeys("pass123");
    driver.findElement(By.id("loginBtn")).click();
    Assert.assertTrue(driver.findElement(By.id("dashboard")).isDisplayed());
}
```

Only developers can read this. Your manager, BA, or product owner has no idea what this test does.

**Cucumber solves this.** It lets you write tests in plain English (called **Gherkin**):

```gherkin
Scenario: Successful login
  Given I am on the login page
  When I enter username "john"
  And I enter password "pass123"
  And I click the login button
  Then I should see the dashboard
```

**Anyone can read this.** Your manager, your BA, new team members — everyone understands what's being tested.

But how does English become code? That's where **Step Definitions** come in.

---

## Part 3: The Three Layers (Feature → Steps → Pages)

Cucumber + Playwright has three layers. Think of it like a sandwich:

```
┌─────────────────────────────────────────────────────────┐
│  LAYER 1: FEATURE FILE (.feature)                       │
│  Written in: Plain English (Gherkin)                    │
│  Who writes: QA + Business together                     │
│  Example: "When I enter username 'john'"                │
│                                                          │
│  This is WHAT to test                                    │
└──────────────────────┬──────────────────────────────────┘
                       │ maps to
┌──────────────────────▼──────────────────────────────────┐
│  LAYER 2: STEP DEFINITION (.steps.ts)                   │
│  Written in: TypeScript code                            │
│  Who writes: QA Automation engineer (you!)              │
│  Example: When('I enter username {string}',             │
│            async (username) => {                         │
│              await loginPage.fillUsername(username);     │
│            });                                           │
│                                                          │
│  This is the GLUE between English and code              │
└──────────────────────┬──────────────────────────────────┘
                       │ calls
┌──────────────────────▼──────────────────────────────────┐
│  LAYER 3: PAGE OBJECT (.page.ts)                        │
│  Written in: TypeScript code                            │
│  Who writes: QA Automation engineer (you!)              │
│  Example: class LoginPage {                              │
│             async fillUsername(user: string) {            │
│               await this.page.locator('#username')       │
│                 .fill(user);                             │
│             }                                            │
│           }                                              │
│                                                          │
│  This is HOW to interact with the actual web page       │
└─────────────────────────────────────────────────────────┘
```

**In Appium terms:**
- Feature file = your test plan document (but executable!)
- Step definitions = your @Test methods
- Page objects = same as Appium page objects

---

## Part 4: Let's Walk Through a Real Example

Let's trace ONE scenario from English to execution. I'll use the onboarding feature from our project.

### Step 1: The Feature File

File: `features/onboarding/customer-onboarding.feature`

```gherkin
@onboarding @auth
Feature: Customer Onboarding
  As an AML analyst
  I want to onboard new customers
  So that their KYC information is captured

  Background:
    Given I am logged into the AML portal
    And I navigate to "Cases" > "New Onboarding"

  @smoke @critical
  Scenario: Successfully onboard an individual customer
    When I select "Individual" as the customer type
    And I enter the following customer details:
      | field         | value        |
      | First Name    | John         |
      | Last Name     | TestSmith    |
      | Date of Birth | 01/15/1985   |
      | SSN           | 123-45-6789  |
    And I submit the onboarding
    Then I should see no errors
```

Let me break down every piece:

```
@onboarding @auth          ← TAGS: like TestNG groups. Used to filter which tests to run.
                             @auth tells our hooks to login before this feature.

Feature: Customer Onboarding  ← FEATURE NAME: describes the feature being tested

  As an AML analyst            ← USER STORY: who, what, why (documentation only,
  I want to ...                  Cucumber ignores these lines)
  So that ...

  Background:                  ← BACKGROUND: runs BEFORE every scenario in this file.
    Given I am logged in         Like @BeforeMethod in TestNG.
    And I navigate to ...

  @smoke @critical             ← SCENARIO TAGS: this test is in smoke AND critical suites

  Scenario: Successfully ...   ← SCENARIO: one test case. Like one @Test method.

    When I select "Individual"   ← STEP: each line maps to a step definition function.
    And I enter the following:     "Given", "When", "Then", "And", "But" are all keywords.
      | field      | value    |    This is a DATA TABLE — like a parameterized test.
      | First Name | John     |
    Then I should see no errors  ← ASSERTION step
```

### Step 2: The Step Definition

When Cucumber reads `When I select "Individual" as the customer type`, it looks for a matching step definition.

File: `step-definitions/onboarding/onboarding.steps.ts`

```typescript
import { When } from '@cucumber/cucumber';
import { PegaWorld } from '../../src/support/world';

// This function runs when Cucumber sees: When I select "___" as the customer type
//                                              ↓
When('I select {string} as the customer type', async function (this: PegaWorld, type: string) {
  //          ↑                                                                    ↑
  //    {string} captures     ←─────────── the captured text goes into ──────→  type parameter
  //    the quoted text

  await this.pages.onboarding.selectDropdown('Customer Type', type);
  //    ↑              ↑              ↑
  //    this = World   page object    page object method
});
```

**Pattern matching explained:**

```
Gherkin:     When I select "Individual" as the customer type
Pattern:     When('I select {string} as the customer type', ...)
                           ↑
                    {string} matches "Individual" and passes it as a parameter

Other patterns:
  {int}      matches a number       → 42
  {float}    matches a decimal      → 3.14
  {string}   matches quoted text    → "hello"
  {word}     matches a single word  → hello (no quotes needed)
```

**Data Table handling:**

```typescript
// Gherkin:
//   And I enter the following customer details:
//     | field         | value        |
//     | First Name    | John         |
//     | Last Name     | TestSmith    |

When('I enter the following customer details:', async function (this: PegaWorld, table: DataTable) {
  //                                                                              ↑
  //                                                              Cucumber auto-passes the table

  const rows = table.hashes();
  // rows = [
  //   { field: 'First Name', value: 'John' },
  //   { field: 'Last Name',  value: 'TestSmith' },
  // ]

  for (const row of rows) {
    await this.pages.onboarding.fillField(row.field, row.value);
  }
});
```

### Step 3: The Page Object

The step definition calls `this.pages.onboarding.selectDropdown(...)`. What does that do?

File: `src/pages/common/pega-base.page.ts`

```typescript
import { Page } from 'playwright';

export class PegaBasePage {
  constructor(protected page: Page) {}
  //                          ↑
  //            This is like AppiumDriver in Appium.
  //            It's the browser page you interact with.

  async selectDropdown(label: string, value: string) {
    const ctx = await this.content();  // Handle Pega's iframes

    // In Appium, you'd write:
    //   driver.findElement(By.xpath("//select[@aria-label='Customer Type']"))
    //         .sendKeys("Individual");

    // In Playwright, it's:
    await (ctx as any).locator(`[aria-label="${label}"]`).selectOption({ label: value });

    // Playwright AUTO-WAITS for the element. No explicit wait needed!
  }

  async fillField(label: string, value: string) {
    const ctx = await this.content();

    // In Appium:
    //   WebElement field = driver.findElement(By.xpath("//input[@aria-label='First Name']"));
    //   field.clear();
    //   field.sendKeys("John");

    // In Playwright:
    const field = (ctx as any).locator(`[aria-label="${label}"]`).first();
    await field.clear();
    await field.fill(value);    // fill() is like sendKeys() but better
  }

  async clickButton(label: string) {
    const ctx = await this.content();

    // In Appium:
    //   driver.findElement(By.xpath("//button[contains(text(),'Submit')]")).click();

    // In Playwright:
    await (ctx as any).locator(`button:has-text("${label}")`).first().click();

    // After clicking, wait for Pega to finish loading
    await pegaWaitForReady(this.page);
  }
}
```

### The Full Flow Visualized:

```
YOU RUN: npx cucumber-js --tags @smoke

Cucumber reads: features/onboarding/customer-onboarding.feature

  1. Sees @auth tag → Before hook runs → launches browser → logs in
  2. Background: "Given I am logged into the AML portal"
     → Finds matching step in common.steps.ts
     → Calls loginPage.login()
     → Playwright opens browser, fills credentials, clicks login
  3. Background: "And I navigate to Cases > New Onboarding"
     → Finds matching step in common.steps.ts
     → Calls navigationPage.navigateTo('Cases', 'New Onboarding')
     → Playwright clicks menu items
  4. "When I select Individual as the customer type"
     → Finds matching step in onboarding.steps.ts
     → Calls onboardingPage.selectDropdown('Customer Type', 'Individual')
     → Playwright selects from dropdown
  5. "And I enter the following customer details: [table]"
     → Finds matching step in onboarding.steps.ts
     → Loops through table, calls fillField() for each row
     → Playwright fills each form field
  6. "And I submit the onboarding"
     → Calls clickButton('Submit for Review')
     → Playwright clicks submit
  7. "Then I should see no errors"
     → Finds matching step in common.steps.ts
     → Checks page for error messages
     → If errors found → TEST FAILS
     → If no errors → TEST PASSES

  After hook runs → takes screenshot if failed → closes browser
```

---

## Part 5: The World (How Steps Share Data)

In Appium/TestNG, you share data between test methods using class fields:

```java
public class MyTest {
    private String caseId;  // shared between methods

    @Test public void step1() { caseId = createCase(); }
    @Test public void step2() { openCase(caseId); }
}
```

In Cucumber, each scenario gets a fresh **World** object. It's the `this` inside every step:

```typescript
// src/support/world.ts

export class PegaWorld extends World {
  browser!: Browser;           // The browser instance
  page!: Page;                 // The active page (like AppiumDriver)
  pages!: PageObjects;         // All page objects

  scenarioData: Record<string, any> = {};  // Share data between steps

  store(key: string, value: any) { this.scenarioData[key] = value; }
  retrieve(key: string): any { return this.scenarioData[key]; }
}
```

Using it in steps:

```typescript
// Step 1: Create a case and save the ID
When('I create a new onboarding case', async function (this: PegaWorld) {
  await this.pages.navigation.createNewCase('Customer Onboarding');
  const caseId = await this.pages.onboarding.getCaseStatus();
  this.store('caseId', caseId);    // Save for later steps
});

// Step 2: Use the saved case ID
Then('I should be able to find the case', async function (this: PegaWorld) {
  const caseId = this.retrieve('caseId');    // Get from earlier step
  await this.pages.navigation.searchCase(caseId);
});
```

---

## Part 6: Hooks (Setup/Teardown)

In Appium/TestNG:
```java
@BeforeMethod  →  launch driver
@AfterMethod   →  quit driver, take screenshot on failure
@BeforeClass   →  one-time setup
```

In Cucumber:
```typescript
// src/support/hooks.ts

Before(async function (this: PegaWorld) {
  // Runs before EVERY scenario
  // Like @BeforeMethod — launches browser
  await this.init();
});

Before({ tags: '@auth' }, async function (this: PegaWorld) {
  // Runs before scenarios tagged @auth
  // Like a conditional @BeforeMethod
  await this.pages.login.login(username, password);
});

After(async function (this: PegaWorld, scenario) {
  // Runs after EVERY scenario
  // Like @AfterMethod

  if (scenario.result?.status === Status.FAILED) {
    // Take screenshot on failure — attaches to report
    const buffer = await this.page.screenshot({ fullPage: true });
    this.attach(buffer, 'image/png');    // Shows in Cucumber HTML report
  }

  await this.teardown();  // Close browser
});
```

---

## Part 7: Locator Strategies (Appium vs Playwright)

This is where things get really different (and better):

```
APPIUM                                    PLAYWRIGHT
──────                                    ──────────

By.id("submitBtn")                    →   page.locator('#submitBtn')

By.xpath("//button[@text='Submit']")  →   page.locator('button:has-text("Submit")')
                                          // or even simpler:
                                          page.getByRole('button', { name: 'Submit' })

By.className("error-msg")            →   page.locator('.error-msg')

By.accessibilityId("username")       →   page.getByLabel('Username')
                                          // or
                                          page.locator('[aria-label="Username"]')

By.cssSelector("input[type='email']")→   page.locator('input[type="email"]')

// FINDING MULTIPLE ELEMENTS
driver.findElements(By.className("item"))  →  page.locator('.item')
  .size()                                       .count()

// WAITING (the biggest difference!)
// Appium: you MUST write explicit waits
new WebDriverWait(driver, 10)
  .until(ExpectedConditions
    .visibilityOfElementLocated(By.id("x")));

// Playwright: AUTOMATIC. Just use the locator.
await page.locator('#x').click();
// It automatically waits up to 30 seconds for
// the element to be visible, stable, and clickable.
// No WebDriverWait needed!
```

### Playwright Locator Priority (best → worst):

```typescript
// 1. BEST: By role (semantic, resilient)
page.getByRole('button', { name: 'Submit' })
page.getByRole('textbox', { name: 'Email' })

// 2. GREAT: By label (accessible, stable)
page.getByLabel('First Name')
page.getByPlaceholder('Enter your email')

// 3. GOOD: By text content
page.getByText('Welcome back')
page.locator('button:has-text("Submit")')

// 4. OK: By CSS selector
page.locator('.submit-button')
page.locator('[data-test-id="submit"]')

// 5. AVOID: By ID (Pega regenerates these!)
page.locator('#dynamicId123')   // This WILL break

// 6. LAST RESORT: By XPath
page.locator('xpath=//div[@class="content"]//button')
```

---

## Part 8: How Playwright Handles Web-Specific Things

### iframes (Pega uses them heavily)

In Appium, you don't deal with iframes. In web apps (especially Pega), content is nested inside iframes:

```typescript
// Switching to an iframe
// Selenium/Appium way:
driver.switchTo().frame("PegaGadget0Ifr");

// Playwright way:
const frame = page.frameLocator('#PegaGadget0Ifr');
await frame.locator('button:has-text("Submit")').click();
// You DON'T need to "switch back" — each frameLocator is independent

// Our project handles this automatically in PegaBasePage:
async content() {
  return getPegaMainFrame(this.page);
  // Auto-detects the iframe and returns the right context
}
```

### Navigation

```typescript
// Go to a URL
await page.goto('https://example.com');

// Wait for navigation after clicking a link
await page.locator('a:has-text("Dashboard")').click();
// Playwright auto-waits for navigation

// Get current URL
const url = page.url();
```

### Dropdowns

```typescript
// HTML <select> dropdown
await page.locator('select#country').selectOption({ label: 'United States' });
// or by value
await page.locator('select#country').selectOption('US');
```

### File Upload

```typescript
// In Appium: driver.findElement(By.id("upload")).sendKeys("/path/to/file");
// In Playwright:
await page.locator('input[type="file"]').setInputFiles('/path/to/file.pdf');
```

### Screenshots

```typescript
// Full page screenshot
await page.screenshot({ path: 'screenshot.png', fullPage: true });

// Element screenshot
await page.locator('.my-component').screenshot({ path: 'component.png' });
```

---

## Part 9: Running Tests — The Commands

```bash
# ─── Install everything (one time) ───
npm install
npx playwright install --with-deps chromium

# ─── Run ALL tests ───
npx cucumber-js

# ─── Run by TAG (most common) ───
npx cucumber-js --tags @smoke           # Only smoke tests
npx cucumber-js --tags @sanity          # Only sanity tests
npx cucumber-js --tags @onboarding      # Only onboarding tests
npx cucumber-js --tags "@smoke and @critical"   # Smoke AND critical
npx cucumber-js --tags "@regression and not @screening"  # Regression but NOT screening

# ─── Run specific feature file ───
npx cucumber-js features/onboarding/customer-onboarding.feature

# ─── Run specific scenario by line number ───
npx cucumber-js features/onboarding/customer-onboarding.feature:18

# ─── Dry run (check steps without executing) ───
npx cucumber-js --dry-run
# This shows which steps are defined and which are UNDEFINED
# Very useful when writing new features!

# ─── Using npm scripts (shortcuts) ───
npm run test:smoke
npm run test:sanity
npm run test:regression
npm run test:onboarding
npm run test:sar

# ─── Show browser (headed mode, great for debugging) ───
HEADLESS=false npx cucumber-js --tags @smoke

# ─── Slow motion (see what's happening) ───
SLOW_MO=1000 HEADLESS=false npx cucumber-js --tags @smoke
# Adds 1 second delay between each action

# ─── Run against different environment ───
ENV=uat npm run test:smoke
ENV=sit npm run test:sanity

# ─── Re-run only FAILED tests from last run ───
npm run test:rerun
```

---

## Part 10: Debugging Failed Tests

### Method 1: Headed mode (watch the browser)

```bash
HEADLESS=false SLOW_MO=500 npx cucumber-js features/onboarding/ 
```
This opens a real browser and slows down so you can see what's happening.

### Method 2: Screenshots (auto-captured on failure)

Our hooks automatically capture a screenshot when a test fails. Check `reports/screenshots/`.

### Method 3: Playwright Trace Viewer

```bash
# Record a trace
npx cucumber-js --tags @smoke
# If you add trace recording in hooks, you get a trace file

# View the trace (shows every action, network call, screenshot)
npx playwright show-trace reports/traces/trace.zip
```

### Method 4: Playwright Inspector (step-by-step debugging)

```bash
PWDEBUG=1 npx cucumber-js features/onboarding/
```
This opens a debugger where you can step through each action and inspect the page.

---

## Part 11: Project File Walkthrough

Here's every file in our project and what it does:

```
pega-aml-bdd/
│
├── cucumber.js                 ← Cucumber config: where to find features, steps,
│                                  and what report format to use
│
├── package.json                ← Dependencies: cucumber, playwright, typescript
│
├── tsconfig.json               ← TypeScript config (we write in TS, not JS)
│
├── .env.example                ← Template for environment variables (copy to .env)
│
├── Jenkinsfile                 ← CI/CD pipeline (runs tests automatically)
│
├── features/                   ← ALL FEATURE FILES (Gherkin)
│   ├── onboarding/             
│   │   └── customer-onboarding.feature   ← Onboarding test scenarios
│   ├── refresh/
│   │   └── periodic-review.feature       ← KYC refresh scenarios
│   ├── maintenance/
│   │   └── address-change.feature        ← Customer data change scenarios
│   ├── sar/
│   │   └── sar-filing.feature            ← SAR filing scenarios
│   ├── screening/
│   │   └── ofac-screening.feature        ← OFAC screening scenarios
│   ├── smoke/
│   │   └── smoke.feature                 ← Quick health check (run after deploy)
│   └── sanity/
│       └── sanity.feature                ← Post-deployment sanity check
│
├── step-definitions/           ← STEP IMPLEMENTATIONS (glue code)
│   ├── common/
│   │   ├── common.steps.ts     ← Shared steps: login, nav, form fill, validation
│   │   └── smoke.steps.ts      ← Smoke-specific steps
│   ├── onboarding/
│   │   └── onboarding.steps.ts ← Onboarding-specific steps
│   ├── refresh/
│   │   └── refresh.steps.ts
│   ├── maintenance/
│   │   └── maintenance.steps.ts
│   ├── sar/
│   │   └── sar.steps.ts
│   └── screening/
│       └── screening.steps.ts
│
├── src/                        ← FRAMEWORK CODE
│   ├── pages/                  ← PAGE OBJECTS (same concept as Appium!)
│   │   ├── common/
│   │   │   ├── pega-base.page.ts    ← Base class: every page extends this
│   │   │   │                          Handles iframes, waits, common methods
│   │   │   ├── login.page.ts        ← Login/SSO page
│   │   │   └── navigation.page.ts   ← Portal menu, search, worklist
│   │   ├── onboarding/
│   │   │   └── customer-onboarding.page.ts
│   │   ├── refresh/
│   │   │   └── periodic-review.page.ts
│   │   ├── maintenance/
│   │   │   └── customer-maintenance.page.ts
│   │   ├── sar/
│   │   │   └── sar-filing.page.ts
│   │   └── screening/
│   │       └── ofac-screening.page.ts
│   │
│   ├── helpers/
│   │   └── pega.helpers.ts     ← Pega-specific utilities:
│   │                              - Smart selectors (survive deployments)
│   │                              - Custom waits (Pega loading spinners)
│   │                              - Iframe auto-detection
│   │
│   ├── support/
│   │   ├── world.ts            ← Cucumber World: holds browser + page objects
│   │   │                          Every step gets this as `this`
│   │   └── hooks.ts            ← Before/After hooks: setup, teardown,
│   │                              screenshot on failure
│   │
│   └── config/
│       ├── env.config.ts       ← Environment switcher (dev/sit/uat/prod)
│       └── environments/
│           ├── dev.env
│           ├── sit.env
│           └── uat.env
│
├── scripts/
│   └── generate-report.js     ← Generates HTML report from Cucumber JSON
│
├── docker/
│   └── Dockerfile             ← Run tests in a container (for CI/CD)
│
└── reports/                   ← Generated reports (gitignored)
    ├── cucumber-report.html
    ├── cucumber-report.json
    └── screenshots/
```

---

## Part 12: How to Add a New Test (Step by Step)

Let's say your team gets a new Jira story: "Add phone number validation to onboarding."

### Step 1: Write the Feature

Create or edit `features/onboarding/customer-onboarding.feature`:

```gherkin
  @regression @negative
  Scenario: Reject onboarding with invalid phone number
    When I select "Individual" as the customer type
    And I enter the following customer details:
      | field        | value        |
      | First Name   | Test         |
      | Last Name    | PhoneUser    |
      | Phone Number | abc-not-valid|
    And I submit the onboarding
    Then I should see an error message containing "phone"
```

### Step 2: Dry Run to See What's Missing

```bash
npx cucumber-js features/onboarding/ --dry-run
```

Output might say:
```
? When I enter the following customer details:    # Already defined ✓
? And I submit the onboarding                     # Already defined ✓
? Then I should see an error message containing   # Already defined ✓
```

All steps are already defined! The common steps handle generic form filling and error checking. You don't need to write any new code.

### Step 3: Run It

```bash
npx cucumber-js features/onboarding/customer-onboarding.feature:XX
```
(Replace XX with the line number of your new scenario)

### When You DO Need New Steps

If you had a step like `When I verify the phone number format is valid`, you'd need to create it:

```typescript
// step-definitions/onboarding/onboarding.steps.ts

When('I verify the phone number format is valid', async function (this: PegaWorld) {
  const phone = await this.pages.onboarding.getFieldValue('Phone Number');
  const isValid = /^\d{3}-\d{3}-\d{4}$/.test(phone);
  expect(isValid).toBeTruthy();
});
```

---

## Part 13: Common Mistakes Beginners Make

### Mistake 1: Writing too-specific steps
```gherkin
# BAD — too specific, not reusable
When I click the blue submit button on the onboarding form

# GOOD — generic, reusable across all features
When I click the "Submit" button
```

### Mistake 2: Putting logic in feature files
```gherkin
# BAD — implementation details in Gherkin
When I find element by CSS ".submit-btn" and click it

# GOOD — business language
When I submit the onboarding
```

### Mistake 3: Not reusing common steps
```gherkin
# BAD — duplicating steps across features
# onboarding.feature: When I fill the "First Name" field with "John"
# maintenance.feature: When I type "John" into the "First Name" input

# GOOD — one shared step in common.steps.ts
When I fill "First Name" with "John"
# This works in ANY feature file
```

### Mistake 4: Forgetting async/await
```typescript
# BAD — forgetting await (test passes but doesn't actually wait)
When('I click submit', async function(this: PegaWorld) {
  this.pages.onboarding.submitOnboarding();  // Missing await!
});

# GOOD
When('I click submit', async function(this: PegaWorld) {
  await this.pages.onboarding.submitOnboarding();  // With await
});
```

### Mistake 5: Using Pega's dynamic IDs
```typescript
// BAD — Pega changes this ID on every deployment!
page.locator('#pyID_abc123_def456');

// GOOD — use text, label, or role (stable across deployments)
page.locator('button:has-text("Submit")');
page.locator('[aria-label="First Name"]');
```

---

## Part 14: Quick Reference Card

```
GHERKIN KEYWORDS:
  Feature:           Describes a feature (one per file)
  Background:        Runs before every scenario (like @BeforeMethod)
  Scenario:          One test case
  Scenario Outline:  Data-driven test (used with Examples table)
  Examples:          Data table for Scenario Outline
  Given              Precondition / setup
  When               Action
  Then               Expected result / assertion
  And                Continues previous Given/When/Then
  But                Negative continuation
  @tag               Tag for filtering

PLAYWRIGHT QUICK REFERENCE:
  page.goto(url)                    Navigate to URL
  page.locator(selector)            Find element(s)
  locator.click()                   Click element
  locator.fill('text')              Type text (clears first)
  locator.selectOption({label})     Select dropdown
  locator.isVisible()               Check visibility
  locator.textContent()             Get text
  locator.inputValue()              Get input value
  locator.count()                   Count matching elements
  locator.first()                   First match
  locator.nth(2)                    Third match (0-indexed)
  page.screenshot({path})           Take screenshot
  page.waitForURL(pattern)          Wait for URL change

CUCUMBER CLI:
  npx cucumber-js                   Run all tests
  npx cucumber-js --tags @smoke     Run by tag
  npx cucumber-js --dry-run         Check without executing
  npx cucumber-js --parallel 3      Run 3 workers
  npx cucumber-js file.feature:20   Run scenario at line 20
```
