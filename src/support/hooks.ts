/**
 * CUCUMBER HOOKS
 * ===============
 * Lifecycle hooks that run before/after scenarios.
 * Handles browser setup, teardown, screenshots on failure, and reporting.
 */

import {
  Before,
  After,
  BeforeAll,
  AfterAll,
  BeforeStep,
  AfterStep,
  Status,
} from '@cucumber/cucumber';
import { PegaWorld } from './world';
import * as fs from 'fs';
import * as path from 'path';

// ── Ensure report directories exist ──
BeforeAll(async function () {
  const dirs = ['reports', 'reports/screenshots', 'reports/videos', 'reports/traces'];
  dirs.forEach(dir => fs.mkdirSync(dir, { recursive: true }));
  console.log(`[Hooks] Environment: ${process.env.ENV || 'dev'}`);
});

// ── Before each scenario: launch browser ──
Before(async function (this: PegaWorld) {
  await this.init();
});

// ── Before scenarios tagged @auth: login first ──
Before({ tags: '@auth' }, async function (this: PegaWorld) {
  if (this.config.ssoEnabled) {
    await this.pages.login.loginSSO();
  } else {
    await this.pages.login.login(this.config.pegaUsername, this.config.pegaPassword);
  }
});

// ── After each scenario: screenshot on failure + cleanup ──
After(async function (this: PegaWorld, scenario) {
  if (scenario.result?.status === Status.FAILED) {
    try {
      // Take screenshot
      const screenshotName = scenario.pickle.name
        .replace(/[^a-zA-Z0-9]/g, '_')
        .substring(0, 80);
      const screenshotPath = path.join(
        'reports', 'screenshots',
        `FAILED_${screenshotName}_${Date.now()}.png`
      );
      const buffer = await this.page.screenshot({ fullPage: true });
      fs.writeFileSync(screenshotPath, buffer);

      // Attach screenshot to Cucumber report
      this.attach(buffer, 'image/png');

      // Attach page URL for debugging
      this.attach(`Failed URL: ${this.page.url()}`, 'text/plain');

      console.log(`[Hooks] Screenshot saved: ${screenshotPath}`);
    } catch (err) {
      console.error('[Hooks] Failed to capture screenshot:', err);
    }
  }

  await this.teardown();
});

// ── After each step: attach step info for detailed reporting ──
AfterStep(async function (this: PegaWorld, { result, pickleStep }) {
  if (result?.status === Status.FAILED) {
    // Attach current URL on step failure
    try {
      this.attach(`Step failed at URL: ${this.page.url()}`, 'text/plain');
    } catch {}
  }
});
