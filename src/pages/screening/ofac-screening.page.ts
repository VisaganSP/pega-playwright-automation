import { PegaBasePage } from '../common/pega-base.page';
import { pegaWaitForReady } from '../../helpers/pega.helpers';

export class OFACScreeningPage extends PegaBasePage {
  async triggerScreening(name: string) {
    await this.fillField('Search Name', name);
    await this.clickButton('Screen');
    await pegaWaitForReady(this.page, 30_000);
  }
  async getScreeningResult(): Promise<string> {
    const result = await this.getFieldValue('Screening Result');
    if (result.includes('No Match')) return 'No Match';
    if (result.includes('Potential')) return 'Potential Match';
    return 'Match';
  }
  async getMatchCount(): Promise<number> {
    const ctx = await this.content();
    const text = await (ctx as any).locator('.match-count').textContent().catch(() => '0');
    return parseInt(text?.replace(/\D/g, '') || '0');
  }
  async dispositionMatch(disposition: string) {
    await this.selectDropdown('Match Disposition', disposition);
    await this.clickButton('Submit Disposition');
  }
}
