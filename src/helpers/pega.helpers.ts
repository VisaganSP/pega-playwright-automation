/**
 * PEGA HELPERS
 * =============
 * Pega-specific utilities: selectors, waits, iframe handling.
 * Used by all page objects.
 */

import { Page, FrameLocator, Locator } from 'playwright';

// ═══════════════════════════════════════
//  PEGA SELECTORS (survive deployments)
// ═══════════════════════════════════════

export const Pega = {
  button: (label: string) =>
    `button:has-text("${label}"), input[type="button"][value="${label}"], a.pega-button:has-text("${label}")`,

  fieldByLabel: (label: string) =>
    `[aria-label="${label}"], label:has-text("${label}") + input, label:has-text("${label}") + textarea`,

  dropdownByLabel: (label: string) =>
    `label:has-text("${label}") + select, [aria-label="${label}"][role="combobox"]`,

  checkboxByLabel: (label: string) =>
    `label:has-text("${label}") input[type="checkbox"], label:has-text("${label}") input[type="radio"]`,

  tab: (title: string) =>
    `[role="tab"]:has-text("${title}"), .tab-title:has-text("${title}")`,

  gridRow: (text: string) =>
    `tr:has(td:has-text("${text}"))`,

  alert: (type: 'error' | 'success' = 'error') => {
    const map = { error: '.error-message, .alert-danger', success: '.success-message, .alert-success' };
    return map[type];
  },

  loadingIndicator: () =>
    '.loading-indicator, .pega-loading, [data-loading="true"], #PEGA_THREAD_RUNNING',

  caseStatus: () =>
    '[data-test-id="case-status"], .case-status-value',

  menuItem: (text: string) =>
    `[role="menuitem"]:has-text("${text}"), .nav-item:has-text("${text}")`,
};

// ═══════════════════════════════════════
//  PEGA WAITS
// ═══════════════════════════════════════

export async function pegaWaitForReady(page: Page, timeout = 30_000): Promise<void> {
  const selectors = ['.loading-indicator', '.pega-loading', '[data-loading="true"]', '#PEGA_THREAD_RUNNING'];
  for (const sel of selectors) {
    try {
      const el = page.locator(sel);
      if (await el.isVisible({ timeout: 2_000 }).catch(() => false)) {
        await el.waitFor({ state: 'hidden', timeout });
      }
    } catch {}
  }
  await page.waitForLoadState('networkidle', { timeout }).catch(() => {});
}

export async function pegaRetry<T>(
  action: () => Promise<T>,
  opts: { retries?: number; delay?: number; name?: string } = {}
): Promise<T> {
  const { retries = 3, delay = 2_000, name = 'action' } = opts;
  for (let i = 1; i <= retries; i++) {
    try {
      return await action();
    } catch (err) {
      if (i === retries) throw err;
      console.warn(`[PegaRetry] ${name} attempt ${i}/${retries} failed, retrying...`);
      await new Promise(r => setTimeout(r, delay));
    }
  }
  throw new Error(`${name} failed after ${retries} retries`);
}

// ═══════════════════════════════════════
//  PEGA IFRAME HANDLER
// ═══════════════════════════════════════

export async function getPegaMainFrame(page: Page): Promise<FrameLocator | Page> {
  const selectors = ['#PegaGadget0Ifr', 'iframe[name*="PegaGadget"]', 'iframe[src*="pyActivity"]'];
  for (const sel of selectors) {
    try {
      const frame = page.frameLocator(sel);
      if (await frame.locator('body').isVisible({ timeout: 3_000 }).catch(() => false)) {
        return frame;
      }
    } catch {}
  }
  return page; // No iframe — content is in main page
}
