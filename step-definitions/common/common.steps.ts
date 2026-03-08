/**
 * COMMON STEP DEFINITIONS
 * ========================
 * Reusable steps shared across ALL feature files.
 * Navigation, login, case search, generic validations.
 */

import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { PegaWorld } from '../../src/support/world';

// ═══════════════════════════════════════
//  NAVIGATION
// ═══════════════════════════════════════

Given('I am logged into the AML portal', async function (this: PegaWorld) {
  if (this.config.ssoEnabled) {
    await this.pages.login.loginSSO();
  } else {
    await this.pages.login.login(this.config.pegaUsername, this.config.pegaPassword);
  }
  const loggedIn = await this.pages.login.isLoggedIn();
  expect(loggedIn).toBeTruthy();
});

Given('I navigate to {string}', async function (this: PegaWorld, menu: string) {
  await this.pages.navigation.navigateTo(menu);
});

Given('I navigate to {string} > {string}', async function (this: PegaWorld, menu: string, subMenu: string) {
  await this.pages.navigation.navigateTo(menu, subMenu);
});

Given('I open the worklist', async function (this: PegaWorld) {
  await this.pages.navigation.openWorklist();
});

Given('I search for case {string}', async function (this: PegaWorld, caseId: string) {
  await this.pages.navigation.searchCase(caseId);
});

Given('I create a new {string} case', async function (this: PegaWorld, caseType: string) {
  await this.pages.navigation.createNewCase(caseType);
});

Given('I open case {string} from the worklist', async function (this: PegaWorld, caseId: string) {
  await this.pages.navigation.openCaseFromWorklist(caseId);
});

// ═══════════════════════════════════════
//  FORM INTERACTIONS
// ═══════════════════════════════════════

When('I fill {string} with {string}', async function (this: PegaWorld, field: string, value: string) {
  // Delegate to whichever page is relevant — base page method works for any page
  await this.pages.navigation.fillField(field, value);
});

When('I select {string} from {string}', async function (this: PegaWorld, value: string, dropdown: string) {
  await this.pages.navigation.selectDropdown(dropdown, value);
});

When('I click the {string} button', async function (this: PegaWorld, label: string) {
  await this.pages.navigation.clickButton(label);
});

When('I click the {string} tab', async function (this: PegaWorld, tabTitle: string) {
  await this.pages.navigation.clickTab(tabTitle);
});

When('I upload {string} to {string}', async function (this: PegaWorld, filePath: string, fieldLabel: string) {
  await this.pages.navigation.uploadFile(fieldLabel, filePath);
});

// ═══════════════════════════════════════
//  VALIDATIONS
// ═══════════════════════════════════════

Then('I should see no errors', async function (this: PegaWorld) {
  const noErrors = await this.pages.navigation.hasNoErrors();
  expect(noErrors).toBeTruthy();
});

Then('I should see an error message containing {string}', async function (this: PegaWorld, expectedText: string) {
  const errors = await this.pages.navigation.getErrorMessages();
  const found = errors.some(e => e.toLowerCase().includes(expectedText.toLowerCase()));
  expect(found, `Expected error containing "${expectedText}" but got: ${errors.join(', ')}`).toBeTruthy();
});

Then('the case status should be {string}', async function (this: PegaWorld, expectedStatus: string) {
  const status = await this.pages.navigation.getCaseStatus();
  expect(status.toLowerCase()).toContain(expectedStatus.toLowerCase());
});

Then('the field {string} should contain {string}', async function (this: PegaWorld, field: string, expected: string) {
  const value = await this.pages.navigation.getFieldValue(field);
  expect(value).toContain(expected);
});

Then('the field {string} should not be empty', async function (this: PegaWorld, field: string) {
  const value = await this.pages.navigation.getFieldValue(field);
  expect(value.trim().length).toBeGreaterThan(0);
});

// ═══════════════════════════════════════
//  DATA STORAGE (share between steps)
// ═══════════════════════════════════════

Given('I store {string} as {string}', async function (this: PegaWorld, value: string, key: string) {
  this.store(key, value);
});

Then('I recall {string}', async function (this: PegaWorld, key: string) {
  const val = this.retrieve(key);
  expect(val).toBeDefined();
});
