import { PegaBasePage } from './pega-base.page';
import { pegaWaitForReady } from '../../helpers/pega.helpers';

export class LoginPage extends PegaBasePage {
  async login(username: string, password: string) {
    await this.page.goto('/prweb/PRServlet', { waitUntil: 'domcontentloaded' });
    await this.page.locator('#txtUserID, input[name="UserIdentifier"]').fill(username);
    await this.page.locator('#txtPassword, input[name="Password"]').fill(password);
    await this.page.locator('#sub, button[type="submit"], input[value="Log in"]').click();
    await pegaWaitForReady(this.page, 60_000);
  }

  async loginSSO() {
    await this.page.goto('/prweb/PRServlet', { waitUntil: 'domcontentloaded' });
    await this.page.waitForURL(/.*adfs.*|.*login\.microsoftonline.*/, { timeout: 15_000 }).catch(() => {});
    const loggedIn = await this.page.locator('.portal-header, .pega-header').isVisible({ timeout: 10_000 }).catch(() => false);
    if (loggedIn) return;
    const userField = this.page.locator('#userNameInput, input[name="loginfmt"], #i0116');
    if (await userField.isVisible({ timeout: 5_000 }).catch(() => false)) {
      await userField.fill(process.env.SSO_USERNAME || '');
      await this.page.locator('#submitButton, input[type="submit"], #idSIButton9').click();
    }
    const passField = this.page.locator('#passwordInput, input[name="passwd"], #i0118');
    if (await passField.isVisible({ timeout: 5_000 }).catch(() => false)) {
      await passField.fill(process.env.SSO_PASSWORD || '');
      await this.page.locator('#submitButton, input[type="submit"], #idSIButton9').click();
    }
    await pegaWaitForReady(this.page, 60_000);
  }

  async isLoggedIn(): Promise<boolean> {
    return this.page.locator('.portal-header, .pega-header').isVisible({ timeout: 10_000 }).catch(() => false);
  }

  async logout() {
    await this.page.locator('.operator-header, .user-menu').click();
    await this.page.locator('text="Log off", text="Logout"').click();
  }
}
