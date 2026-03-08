import { When, Then, DataTable } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { PegaWorld } from '../../src/support/world';

When('I initiate an address change', async function (this: PegaWorld) {
  await this.pages.maintenance.initiateAddressChange();
});

When('I initiate a name change', async function (this: PegaWorld) {
  await this.pages.maintenance.initiateNameChange();
});

When('I enter the new address:', async function (this: PegaWorld, table: DataTable) {
  const data: Record<string, string> = {};
  for (const row of table.hashes()) {
    data[row.field.replace('New ', '').toLowerCase().replace(/ /g, '_')] = row.value;
  }
  // Map to page object expected format
  await this.pages.maintenance.fillNewAddress({
    street: data.street_address || data.street || '',
    city: data.city || '',
    state: data.state || '',
    zip: data.zip_code || data.zip || '',
    country: data.country || 'United States',
  });
});

When('I submit the maintenance request', async function (this: PegaWorld) {
  await this.pages.maintenance.submitMaintenanceRequest();
});

When('I approve the maintenance request', async function (this: PegaWorld) {
  await this.pages.maintenance.approveRequest();
});

Then('the maintenance status should match {string}', async function (this: PegaWorld, pattern: string) {
  const status = await this.pages.maintenance.getMaintenanceStatus();
  expect(status).toMatch(new RegExp(pattern, 'i'));
});

Then('OFAC rescreening should be triggered', async function (this: PegaWorld) {
  const triggered = await this.pages.maintenance.isOFACRescreeningTriggered();
  expect(triggered).toBeTruthy();
});

Then('OFAC rescreening triggered should be {string}', async function (this: PegaWorld, expected: string) {
  const triggered = await this.pages.maintenance.isOFACRescreeningTriggered();
  if (expected.toLowerCase() === 'yes') {
    expect(triggered).toBeTruthy();
  } else {
    expect(triggered).toBeFalsy();
  }
});

Then('I should see an error message containing {string} or {string} or {string}',
  async function (this: PegaWorld, t1: string, t2: string, t3: string) {
    const errors = await this.pages.maintenance.getErrorMessages();
    const combined = errors.join(' ').toLowerCase();
    expect(combined.includes(t1.toLowerCase()) || combined.includes(t2.toLowerCase()) || combined.includes(t3.toLowerCase())).toBeTruthy();
  }
);
