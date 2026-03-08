/**
 * CUCUMBER WORLD
 * ===============
 * The World is Cucumber's context object shared across all step definitions
 * in a scenario. It holds the browser, page, and all Pega page objects.
 *
 * Every step definition accesses this via `this`:
 *   Given('I navigate to onboarding', async function(this: PegaWorld) {
 *     await this.pages.navigation.navigateTo('Cases', 'New Onboarding');
 *   });
 */

import { setWorldConstructor, World, IWorldOptions } from '@cucumber/cucumber';
import { Browser, BrowserContext, Page, chromium } from 'playwright';
import { LoginPage } from '../pages/common/login.page';
import { NavigationPage } from '../pages/common/navigation.page';
import { CustomerOnboardingPage } from '../pages/onboarding/customer-onboarding.page';
import { PeriodicReviewPage } from '../pages/refresh/periodic-review.page';
import { CustomerMaintenancePage } from '../pages/maintenance/customer-maintenance.page';
import { SARFilingPage } from '../pages/sar/sar-filing.page';
import { OFACScreeningPage } from '../pages/screening/ofac-screening.page';
import { getEnvConfig, EnvConfig } from '../config/env.config';

// All page objects accessible via this.pages
export interface PageObjects {
  login: LoginPage;
  navigation: NavigationPage;
  onboarding: CustomerOnboardingPage;
  refresh: PeriodicReviewPage;
  maintenance: CustomerMaintenancePage;
  sar: SARFilingPage;
  screening: OFACScreeningPage;
}

export class PegaWorld extends World {
  browser!: Browser;
  context!: BrowserContext;
  page!: Page;
  pages!: PageObjects;
  config!: EnvConfig;

  // Scenario-level storage (share data between steps)
  scenarioData: Record<string, any> = {};

  constructor(options: IWorldOptions) {
    super(options);
    this.config = getEnvConfig();
  }

  /** Launch browser and create page objects */
  async init(): Promise<void> {
    this.browser = await chromium.launch({
      headless: process.env.HEADLESS !== 'false',
      slowMo: parseInt(process.env.SLOW_MO || '0'),
      args: ['--start-maximized'],
    });

    this.context = await this.browser.newContext({
      viewport: { width: 1920, height: 1080 },
      ignoreHTTPSErrors: true,
      baseURL: this.config.pegaBaseUrl,
    });

    this.page = await this.context.newPage();

    // Set default timeouts for Pega (slower than typical SPAs)
    this.page.setDefaultTimeout(30_000);
    this.page.setDefaultNavigationTimeout(60_000);

    // Initialize all page objects
    this.pages = {
      login: new LoginPage(this.page),
      navigation: new NavigationPage(this.page),
      onboarding: new CustomerOnboardingPage(this.page),
      refresh: new PeriodicReviewPage(this.page),
      maintenance: new CustomerMaintenancePage(this.page),
      sar: new SARFilingPage(this.page),
      screening: new OFACScreeningPage(this.page),
    };
  }

  /** Cleanup after scenario */
  async teardown(): Promise<void> {
    if (this.page) await this.page.close().catch(() => {});
    if (this.context) await this.context.close().catch(() => {});
    if (this.browser) await this.browser.close().catch(() => {});
  }

  /** Store data to share between steps in a scenario */
  store(key: string, value: any): void {
    this.scenarioData[key] = value;
  }

  /** Retrieve data stored by a previous step */
  retrieve(key: string): any {
    return this.scenarioData[key];
  }
}

setWorldConstructor(PegaWorld);
