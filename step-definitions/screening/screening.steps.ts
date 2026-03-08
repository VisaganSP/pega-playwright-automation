import { When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { PegaWorld } from '../../src/support/world';

When('I screen the name {string}', async function (this: PegaWorld, name: string) {
  await this.pages.screening.triggerScreening(name);
});

Then('the screening result should be {string}', async function (this: PegaWorld, expected: string) {
  const result = await this.pages.screening.getScreeningResult();
  expect(result).toBe(expected);
});

Then('the match count should be greater than {int}', async function (this: PegaWorld, min: number) {
  const count = await this.pages.screening.getMatchCount();
  expect(count).toBeGreaterThan(min);
});

When('I disposition the match as {string}', async function (this: PegaWorld, disposition: string) {
  await this.pages.screening.dispositionMatch(disposition);
});
