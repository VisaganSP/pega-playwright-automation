import { PegaBasePage } from '../common/pega-base.page';
import { pegaWaitForReady } from '../../helpers/pega.helpers';

export class SARFilingPage extends PegaBasePage {
  async openSARFromAlert(alertId: string) {
    const ctx = await this.content();
    await (ctx as any).locator(`tr:has-text("${alertId}") a`).click();
    await pegaWaitForReady(this.page);
  }
  async fillSubjectInformation(subject: Record<string, string>) {
    await this.clickTab('Subject Information');
    await this.fillField('Subject Name', subject.name);
    if (subject.dob) await this.fillField('Date of Birth', subject.dob);
    await this.fillField('Account Number', subject.accountNumber);
  }
  async fillSuspiciousActivity(details: Record<string, string>) {
    await this.clickTab('Suspicious Activity');
    await this.fillField('Activity Start Date', details.startDate);
    await this.fillField('Activity End Date', details.endDate);
    await this.fillField('Total Amount', details.amount);
    await this.selectDropdown('Activity Type', details.activityType);
  }
  async fillNarrative(text: string) {
    await this.clickTab('Narrative');
    const ctx = await this.content();
    await (ctx as any).locator('textarea[aria-label="Narrative"], [data-test-id="sar-narrative"] textarea').fill(text);
  }
  async submitForQAReview() { await this.clickButton('Submit for QA'); }
  async qaApprove() { await this.clickButton('Approve'); }
  async qaReject(reason: string) { await this.fillField('QA Rejection Reason', reason); await this.clickButton('Return for Revision'); }
  async getSARStatus(): Promise<string> { return this.getCaseStatus(); }
}
