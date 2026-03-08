import { PegaBasePage } from './pega-base.page';
import { Pega, pegaWaitForReady } from '../../helpers/pega.helpers';

export class NavigationPage extends PegaBasePage {
  async navigateTo(menu: string, subMenu?: string) {
    const ctx = await this.content();
    await (ctx as any).locator(Pega.menuItem(menu)).click();
    if (subMenu) await (ctx as any).locator(Pega.menuItem(subMenu)).click();
    await pegaWaitForReady(this.page);
  }

  async openWorklist() { await this.navigateTo('My Worklist'); }

  async searchCase(caseId: string) {
    const ctx = await this.content();
    const input = (ctx as any).locator('[data-test-id="search-input"], input[placeholder*="Search"]');
    await input.fill(caseId);
    await input.press('Enter');
    await pegaWaitForReady(this.page);
  }

  async createNewCase(caseType: string) {
    await this.clickButton('Create');
    await pegaWaitForReady(this.page, 5_000);
    const ctx = await this.content();
    await (ctx as any).locator(`text="${caseType}"`).click();
    await pegaWaitForReady(this.page);
  }

  async openCaseFromWorklist(caseId: string) {
    await this.openWorklist();
    const ctx = await this.content();
    await (ctx as any).locator(`tr:has-text("${caseId}") a`).click();
    await pegaWaitForReady(this.page);
  }

  async getLoggedInUser(): Promise<string> {
    const ctx = await this.content();
    return (await (ctx as any).locator('.operator-name').textContent()) || '';
  }
}
