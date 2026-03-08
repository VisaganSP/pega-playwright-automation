import { Given, When, Then, DataTable } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { PegaWorld } from '../../src/support/world';

Given('I open alert {string} for SAR filing', async function (this: PegaWorld, alertId: string) {
  await this.pages.sar.openSARFromAlert(alertId);
  this.store('alertId', alertId);
});

When('I fill in subject information:', async function (this: PegaWorld, table: DataTable) {
  const data: Record<string, string> = {};
  for (const row of table.hashes()) data[row.field.replace(/ /g, '_').toLowerCase()] = row.value;
  await this.pages.sar.fillSubjectInformation({
    name: data.subject_name || '',
    accountNumber: data.account_number || '',
    dob: data.date_of_birth || '',
    ssn: data['ssn/tin'] || '',
  });
});

When('I fill in suspicious activity details:', async function (this: PegaWorld, table: DataTable) {
  const data: Record<string, string> = {};
  for (const row of table.hashes()) data[row.field.replace(/ /g, '_').toLowerCase()] = row.value;
  await this.pages.sar.fillSuspiciousActivity({
    startDate: data.activity_start_date || '',
    endDate: data.activity_end_date || '',
    amount: data.total_amount || '',
    activityType: data.activity_type || '',
  });
});

When('I enter the SAR narrative:', async function (this: PegaWorld, narrative: string) {
  await this.pages.sar.fillNarrative(narrative.trim());
});

When('I submit for QA review', async function (this: PegaWorld) {
  await this.pages.sar.submitForQAReview();
});

When('I complete all SAR fields', async function (this: PegaWorld) {
  await this.pages.sar.fillSubjectInformation({ name: 'Test Subject', accountNumber: 'ACCT-001', dob: '', ssn: '' });
  await this.pages.sar.fillSuspiciousActivity({ startDate: '01/01/2025', endDate: '03/01/2025', amount: '49500', activityType: 'Structuring' });
  await this.pages.sar.fillNarrative('Test narrative for structuring activity.');
});

When('QA rejects with reason {string}', async function (this: PegaWorld, reason: string) {
  await this.pages.sar.qaReject(reason);
});

Then('the SAR status should match {string}', async function (this: PegaWorld, pattern: string) {
  const status = await this.pages.sar.getSARStatus();
  expect(status).toMatch(new RegExp(pattern, 'i'));
});
