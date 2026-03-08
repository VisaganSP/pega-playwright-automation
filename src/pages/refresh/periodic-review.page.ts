import { PegaBasePage } from '../common/pega-base.page';
import { pegaWaitForReady } from '../../helpers/pega.helpers';

export class PeriodicReviewPage extends PegaBasePage {
  async openRefreshCase(caseId: string) {
    const ctx = await this.content();
    await (ctx as any).locator(`tr:has-text("${caseId}") a`).click();
    await pegaWaitForReady(this.page);
  }
  async updateRiskRating(rating: string) { await this.clickTab('Risk Assessment'); await this.selectDropdown('Risk Rating', rating); }
  async addAdverseMediaFinding(finding: string) { await this.clickTab('Screening Results'); await this.selectDropdown('Adverse Media', finding); }
  async setDisposition(disposition: string) { await this.selectDropdown('Disposition', disposition); }
  async submitRefresh() { await this.clickButton('Complete Review'); }
  async getNextReviewDate(): Promise<string> { return this.getFieldValue('Next Review Date'); }
  async isEDDTriggered(): Promise<boolean> {
    const ctx = await this.content();
    return (ctx as any).locator('text="Enhanced Due Diligence", text="EDD Required"').isVisible({ timeout: 5_000 }).catch(() => false);
  }
}
