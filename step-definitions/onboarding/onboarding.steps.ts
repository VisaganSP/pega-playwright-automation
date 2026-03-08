import { Given, When, Then, DataTable } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { PegaWorld } from '../../src/support/world';

When('I select {string} as the customer type', async function (this: PegaWorld, type: string) {
  await this.pages.onboarding.selectDropdown('Customer Type', type);
  this.store('customerType', type);
});

When('I enter the following customer details:', async function (this: PegaWorld, table: DataTable) {
  for (const row of table.hashes()) {
    await this.pages.onboarding.fillField(row.field, row.value);
  }
});

When('I enter the following address:', async function (this: PegaWorld, table: DataTable) {
  for (const row of table.hashes()) {
    const val = row.value?.trim();
    if (!val) continue;
    if (['State', 'Country'].includes(row.field)) {
      await this.pages.onboarding.selectDropdown(row.field, val);
    } else {
      await this.pages.onboarding.fillField(row.field, val);
    }
  }
});

When('I trigger CIP verification', async function (this: PegaWorld) {
  await this.pages.onboarding.triggerCIPVerification();
});

When('I submit the onboarding', async function (this: PegaWorld) {
  await this.pages.onboarding.submitOnboarding();
});

When('I add a beneficial owner:', async function (this: PegaWorld, table: DataTable) {
  const data = table.hashes()[0];
  await this.pages.onboarding.clickButton('Add Beneficial Owner');
  await this.pages.onboarding.fillField('Owner Name', data.name);
  await this.pages.onboarding.fillField('Ownership %', data.ownership);
  await this.pages.onboarding.fillField('Date of Birth', data.dob);
  await this.pages.onboarding.clickButton('Save Owner');
});

Then('the CIP result should be {string}', async function (this: PegaWorld, expected: string) {
  const result = await this.pages.onboarding.getCIPResult();
  expect(result).toContain(expected);
});

Then('the risk rating should be {string}', async function (this: PegaWorld, expected: string) {
  const rating = await this.pages.onboarding.getRiskRating();
  expect(rating.toLowerCase()).toContain(expected.toLowerCase());
});

Then('the risk rating should be {string} or {string}', async function (this: PegaWorld, opt1: string, opt2: string) {
  const rating = await this.pages.onboarding.getRiskRating();
  const lower = rating.toLowerCase();
  expect(lower.includes(opt1.toLowerCase()) || lower.includes(opt2.toLowerCase())).toBeTruthy();
});

Then('the case status should match {string}', async function (this: PegaWorld, pattern: string) {
  const status = await this.pages.onboarding.getCaseStatus();
  const regex = new RegExp(pattern, 'i');
  expect(status).toMatch(regex);
});

Then('enhanced CDD review should be triggered', async function (this: PegaWorld) {
  // After entity onboarding with 25%+ BO, CDD should trigger
  const status = await this.pages.onboarding.getCaseStatus();
  expect(status.toLowerCase()).toMatch(/cdd|enhanced|review/i);
});
