import { PegaBasePage } from '../common/pega-base.page';
import { pegaWaitForReady } from '../../helpers/pega.helpers';

export class CustomerMaintenancePage extends PegaBasePage {
  async initiateAddressChange() { await this.selectAction('Address Change'); }
  async initiateNameChange() { await this.selectAction('Name Change'); }
  async fillNewAddress(addr: Record<string, string>) {
    await this.fillField('New Street Address', addr.street);
    await this.fillField('New City', addr.city);
    if (addr.state) await this.selectDropdown('New State', addr.state);
    await this.fillField('New ZIP Code', addr.zip);
    await this.selectDropdown('New Country', addr.country);
  }
  async submitMaintenanceRequest() { await this.clickButton('Submit for Approval'); }
  async approveRequest() { await this.clickButton('Approve'); }
  async rejectRequest(reason: string) { await this.fillField('Rejection Reason', reason); await this.clickButton('Reject'); }
  async isOFACRescreeningTriggered(): Promise<boolean> {
    const ctx = await this.content();
    return (ctx as any).locator('text="OFAC Rescreening", text="Screening Initiated"').isVisible({ timeout: 10_000 }).catch(() => false);
  }
  async getMaintenanceStatus(): Promise<string> { return this.getCaseStatus(); }
}
