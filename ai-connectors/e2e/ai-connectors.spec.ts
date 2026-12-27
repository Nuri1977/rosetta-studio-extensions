/**
 * Rosetta AI connectors in the Studio desktop app (Playwright + Electron).
 *
 * Not part of Studio: this file is copied into a checkout of
 * rosettadb/dbt-studio as e2e/tests/ai-connectors/ai-connectors.spec.ts and
 * run with Studio's own fixtures (see ai-connectors/e2e/README.md). It
 * installs the AI connectors core into the test's userData and opens its
 * Settings page.
 *
 * Screenshots go to AI_CONNECTORS_EVIDENCE_DIR (default: test-results/ai-connectors).
 */

import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { Page } from '@playwright/test';
import { test as base, expect } from '../../fixtures/electron.fixture';
import { findStableWindow } from '../../helpers/window.helper';
import { AppHelper } from '../../helpers/app.helper';
import { NavigationSidebarComponent } from '../../page-objects/components/NavigationSidebar';

const EXTENSIONS_REPO = process.env.AI_CONNECTORS_REPO || path.resolve(__dirname, '../../../../ai-connectors-repo');
const EVIDENCE = path.resolve(process.env.AI_CONNECTORS_EVIDENCE_DIR || 'test-results/ai-connectors');
const PROJECT = 'jaffle_shop';
const SKIP = new Set(['tests', 'evidence', 'node_modules']);

const install = (userData: string, folder: string) => {
  const source = path.join(EXTENSIONS_REPO, 'ai-connectors', folder);
  const manifest = JSON.parse(fs.readFileSync(path.join(source, 'package.json'), 'utf8'));
  const target = path.join(userData, 'extensions', `${manifest.publisher}.${manifest.name}`);
  fs.cpSync(source, target, { recursive: true, filter: (src) => !SKIP.has(path.basename(src)) && path.basename(src) !== 'listing.json' });
};

const shot = async (window: Page, name: string) => {
  fs.mkdirSync(EVIDENCE, { recursive: true });
  await window.screenshot({ path: path.join(EVIDENCE, name) });
};

const test = base.extend({
  userData: async ({}, use, testInfo) => {
    const dir = path.join(os.tmpdir(), `dbt-studio-ai-connectors-${testInfo.title.replace(/[^a-zA-Z0-9]/g, '_')}-${Date.now()}`);
    fs.mkdirSync(dir, { recursive: true });
    install(dir, 'core');
    await use(dir);
  },
});

let mainLog = '';

const openSettings = async (electronApp: Parameters<typeof findStableWindow>[0]) => {
  // Studio can take a while to start on a CI machine, so wait for its
  // sidebar rather than a fixed few seconds.
  const window = await findStableWindow(electronApp);
  await window.waitForLoadState('domcontentloaded');
  await new AppHelper(electronApp, window).skipSetupIfPresent();
  try {
    await window.getByTestId('nav-item-settings').waitFor({ state: 'visible', timeout: 120000 });
  } catch (error) {
    // Say what Studio shows instead, for the CI log.
    const pages = electronApp.windows();
    for (const page of pages) {
      // eslint-disable-next-line no-console
      console.log(`[ai-connectors] window ${page.url()}: ${(await page.locator('body').innerText().catch(() => '')).slice(0, 1500)}`);
    }
    // eslint-disable-next-line no-console
    console.log(`[ai-connectors] Studio log:\n${mainLog.slice(-6000)}`);
    throw error;
  }
  // A desktop-sized window, so the screenshots show the whole page with
  // the Settings list docked beside it.
  await electronApp.evaluate(({ BrowserWindow }) => {
    for (const w of BrowserWindow.getAllWindows()) {
      if (w.isVisible()) {
        w.setMinimumSize(1400, 860);
        w.setContentSize(1400, 860);
      }
    }
  });
  await window.setViewportSize({ width: 1400, height: 860 });
  await window.waitForTimeout(1000);
  await new NavigationSidebarComponent(window).goToSettings();
  await expect(window.locator('input#projectsDirectory')).toBeVisible();
  return window;
};

const openSection = async (window: Page, label: string) => {
  await window.getByText(label, { exact: true }).first().click();
};

test.use({ extraProjects: [PROJECT] });

test.describe('Rosetta AI connectors', () => {
  test('installs the core and opens its page', async ({ electronApp }) => {
    test.setTimeout(300000);
    mainLog = '';
    electronApp.process().stdout?.on('data', (d) => (mainLog += d));
    electronApp.process().stderr?.on('data', (d) => (mainLog += d));
    const window = await openSettings(electronApp);

    // 1. Settings > Extensions lists the core as installed.
    await openSection(window, 'Extensions');
    await expect(window.getByText('Rosetta AI connectors').first()).toBeVisible({ timeout: 30000 });
    await shot(window, '01-settings-extensions-installed.png');

    // 2. The AI connectors page opens; no connector is plugged in.
    await openSection(window, 'AI connectors');
    const page = window.getByTestId('ai-connectors-page');
    await expect(page).toBeVisible({ timeout: 30000 });
    await expect(page.getByText(/No connector uses this page yet/)).toBeVisible({ timeout: 30000 });
    await shot(window, '02-ai-connectors-page.png');
  });
});
