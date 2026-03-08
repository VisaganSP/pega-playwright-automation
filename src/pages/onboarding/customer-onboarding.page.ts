import { PegaBasePage } from '../common/pega-base.page';
import { pegaWaitForReady } from '../../helpers/pega.helpers';

export class CustomerOnboardingPage extends PegaBasePage {
  async fillCustomerInfo(data: Record<string, any>) {
    await this.selectDropdown('Customer Type', data.customerType);
    if (data.customerType === 'Individual') {
      await this.fillField('First Name', data.firstName);
      await this.fillField('Last Name', data.lastName);
      await this.fillField('Date of Birth', data.dateOfBirth);
      await this.fillField('SSN', data.ssn);
    } else {
      await this.fillField('Entity Name', data.entityName || '');
      await this.selectDropdown('Entity Type', data.entityType || 'Corporation');
    }
    await this.fillField('Street Address', data.address?.street || '');
    await this.fillField('City', data.address?.city || '');
    if (data.address?.state) await this.selectDropdown('State', data.address.state);
    await this.fillField('ZIP Code', data.address?.zip || '');
    await this.selectDropdown('Country', data.address?.country || 'United States');
  }
  async triggerCIPVerification() { await this.clickButton('Run CIP Check'); await pegaWaitForReady(this.page, 30_000); }
  async getCIPResult(): Promise<string> { return this.getFieldValue('CIP Status'); }
  async getRiskRating(): Promise<string> { return this.getFieldValue('Risk Rating'); }
  async submitOnboarding() { await this.clickButton('Submit for Review'); }
  async approveOnboarding() { await this.clickButton('Approve'); }
}
