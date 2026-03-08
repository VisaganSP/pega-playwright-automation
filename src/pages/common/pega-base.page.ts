import { Page, expect } from '@playwright/test';
import { Pega, pegaWaitForReady, pegaRetry, getPegaMainFrame } from '../../helpers/pega.helpers';

export class PegaBasePage {
  constructor(protected page: Page) {}

  protected async content() { return getPegaMainFrame(this.page); }

  async goto(path: string) {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    await pegaWaitForReady(this.page);
  }

  async fillField(label: string, value: string) {
    const ctx = await this.content();
    await pegaRetry(async () => {
      const field = (ctx as any).locator(Pega.fieldByLabel(label)).first();
      await field.clear();
      await field.fill(value);
    }, { name: `fill(${label})` });
  }

  async selectDropdown(label: string, value: string) {
    const ctx = await this.content();
    await (ctx as any).locator(Pega.dropdownByLabel(label)).selectOption({ label: value });
    await pegaWaitForReady(this.page);
  }

  async clickButton(label: string) {
    const ctx = await this.content();
    await pegaRetry(async () => {
      await (ctx as any).locator(Pega.button(label)).first().click();
    }, { name: `click(${label})` });
    await pegaWaitForReady(this.page);
  }

  async clickTab(title: string) {
    const ctx = await this.content();
    await (ctx as any).locator(Pega.tab(title)).click();
    await pegaWaitForReady(this.page);
  }

  async getErrorMessages(): Promise<string[]> {
    const ctx = await this.content();
    const errors = (ctx as any).locator(Pega.alert('error'));
    const count = await errors.count();
    const msgs: string[] = [];
    for (let i = 0; i < count; i++) {
      const t = await errors.nth(i).textContent();
      if (t) msgs.push(t.trim());
    }
    return msgs;
  }

  async hasNoErrors(): Promise<boolean> {
    return (await this.getErrorMessages()).length === 0;
  }

  async getCaseStatus(): Promise<string> {
    const ctx = await this.content();
    return (await (ctx as any).locator(Pega.caseStatus()).textContent()) || '';
  }

  async getFieldValue(label: string): Promise<string> {
    const ctx = await this.content();
    return (ctx as any).locator(Pega.fieldByLabel(label)).first().inputValue();
  }

  async uploadFile(label: string, filePath: string) {
    const ctx = await this.content();
    await (ctx as any).locator(`label:has-text("${label}") ~ input[type="file"]`).setInputFiles(filePath);
    await pegaWaitForReady(this.page);
  }

  async selectAction(action: string) {
    await this.clickButton('Actions');
    await pegaWaitForReady(this.page, 5_000);
    const ctx = await this.content();
    await (ctx as any).locator(`[role="menuitem"]:has-text("${action}")`).click();
    await pegaWaitForReady(this.page);
  }
}
