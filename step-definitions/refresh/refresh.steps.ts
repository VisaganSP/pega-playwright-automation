import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { PegaWorld } from '../../src/support/world';

Given('I open refresh case {string}', async function (this: PegaWorld, caseId: string) {
  await this.pages.refresh.openRefreshCase(caseId);
  this.store('currentCaseId', caseId);
});

When('I set disposition to {string}', async function (this: PegaWorld, disposition: string) {
  await this.pages.refresh.setDisposition(disposition);
});

When('I complete the refresh review', async function (this: PegaWorld) {
  await this.pages.refresh.submitRefresh();
});

When('I update adverse media finding to {string}', async function (this: PegaWorld, finding: string) {
  await this.pages.refresh.addAdverseMediaFinding(finding);
});

When('I update risk rating to {string}', async function (this: PegaWorld, rating: string) {
  await this.pages.refresh.updateRiskRating(rating);
});

Then('the next review date should not be empty', async function (this: PegaWorld) {
  const date = await this.pages.refresh.getNextReviewDate();
  expect(date.trim().length).toBeGreaterThan(0);
});

Then('EDD workflow should be triggered', async function (this: PegaWorld) {
  const triggered = await this.pages.refresh.isEDDTriggered();
  expect(triggered).toBeTruthy();
});
