import { Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { PegaWorld } from '../../src/support/world';

Then('I should be on the AML portal dashboard', async function (this: PegaWorld) {
  const loggedIn = await this.pages.login.isLoggedIn();
  expect(loggedIn).toBeTruthy();
});
