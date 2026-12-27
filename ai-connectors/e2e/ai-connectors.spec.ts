/**
 * Rosetta AI connectors in the Studio desktop app (Playwright + Electron).
 *
 * Not part of Studio: this file is copied into a checkout of
 * rosettadb/dbt-studio as e2e/tests/ai-connectors/ai-connectors.spec.ts and
 * run with Studio's own fixtures (see ai-connectors/e2e/README.md). It
 * installs the AI connectors core and the Local files connector into the
 * test's userData, switches the connector on through its Settings page, and
 * checks that Studio's AI settings list its MCP server. With GEMINI_API_KEY
 * or NVIDIA_NIM_API_KEY in the environment it also adds that AI provider and
 * has the assistant use the connector in a chat.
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
import { addProviderAndChat } from './ai-connectors.chat';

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

// A small dbt project the assistant is allowed to look at.
const makeDemoProject = () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'jaffle-shop-'));
  fs.writeFileSync(path.join(folder, 'dbt_project.yml'), "name: 'jaffle_shop'\nversion: '1.0.0'\nprofile: 'jaffle_shop'\n");
  fs.mkdirSync(path.join(folder, 'models', 'staging'), { recursive: true });
  fs.writeFileSync(path.join(folder, 'models', 'customers.sql'), 'select * from {{ ref(\'stg_customers\') }}\n');
  fs.writeFileSync(path.join(folder, 'models', 'staging', 'stg_customers.sql'), 'select id as customer_id, first_name from raw_customers\n');
  return folder;
};

const shot = async (window: Page, name: string) => {
  fs.mkdirSync(EVIDENCE, { recursive: true });
  await window.screenshot({ path: path.join(EVIDENCE, name) });
};

const test = base.extend<{ demoFolder: string }>({
  userData: async ({}, use, testInfo) => {
    const dir = path.join(os.tmpdir(), `dbt-studio-ai-connectors-${testInfo.title.replace(/[^a-zA-Z0-9]/g, '_')}-${Date.now()}`);
    fs.mkdirSync(dir, { recursive: true });
    install(dir, 'core');
    install(dir, 'connector-filesystem');
    await use(dir);
  },
  // eslint-disable-next-line no-empty-pattern
  demoFolder: async ({}, use) => use(makeDemoProject()),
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

const AI_KEYS: { env: string; provider: string }[] = [
  { env: 'GEMINI_API_KEY', provider: 'gemini' },
  { env: 'NVIDIA_NIM_API_KEY', provider: 'nvidia' },
];

test.use({ extraProjects: [PROJECT] });

test.describe('Rosetta AI connectors', () => {
  test('installs, connects Local files and lists it as an MCP server', async ({ electronApp, demoFolder }) => {
    test.setTimeout(300000);
    mainLog = '';
    electronApp.process().stdout?.on('data', (d) => (mainLog += d));
    electronApp.process().stderr?.on('data', (d) => (mainLog += d));
    // The folder picker is the operating system's; answer it with the demo
    // project, as if the user had picked it.
    await electronApp.evaluate(({ dialog }, folder) => {
      // eslint-disable-next-line no-param-reassign
      dialog.showOpenDialog = (async () => ({ canceled: false, filePaths: [folder] })) as any;
    }, demoFolder);

    const window = await openSettings(electronApp);

    // 1. Settings > Extensions lists both extensions as installed.
    await openSection(window, 'Extensions');
    await expect(window.getByText('Rosetta AI connectors').first()).toBeVisible({ timeout: 30000 });
    await expect(window.getByText('AI connector: Local files').first()).toBeVisible();
    await shot(window, '01-settings-extensions-installed.png');

    // 2. The AI connectors page: add the folder and switch Local files on.
    await openSection(window, 'AI connectors');
    const card = window.getByTestId('ai-connector-filesystem');
    await expect(card).toBeVisible({ timeout: 30000 });
    await window.getByTestId('ai-connector-add-folder-folders').click();
    await expect(card.getByText(demoFolder)).toBeVisible();
    await window.getByTestId('ai-connector-switch-filesystem').check();
    await expect(window.getByTestId('ai-connector-status-filesystem')).toHaveText('Connected', { timeout: 30000 });
    await shot(window, '02-ai-connectors-local-files-connected.png');

    // 3. Settings > AI Settings > MCP Servers lists the connector's server.
    await openSection(window, 'AI Settings');
    await window.getByRole('tab', { name: 'MCP Servers' }).click();
    await expect(window.getByText('Local files').first()).toBeVisible({ timeout: 30000 });
    await shot(window, '03-ai-settings-mcp-servers.png');

    // 4. Studio's own MCP client starts the connector's server and lists its tools.
    const row = window.getByRole('group', { name: /Local files/ });
    await row.getByRole('button', { name: 'Connect', exact: true }).click();
    await expect(window.getByRole('button', { name: 'Disconnect' })).toBeVisible({ timeout: 60000 });
    await row.getByRole('button', { name: 'Show tools' }).click();
    await expect(window.getByText(/All Tools \(\d+\)/)).toBeVisible({ timeout: 60000 });
    await expect(window.getByText('list_directory').first()).toBeVisible();
    await shot(window, '04-mcp-server-connected-tools.png');

    // 5. With a key, the assistant uses the connector in a chat.
    const key = AI_KEYS.find((k) => process.env[k.env]);
    if (!key) {
      test.info().annotations.push({ type: 'note', description: 'No GEMINI_API_KEY or NVIDIA_NIM_API_KEY: the chat step was skipped.' });
      return;
    }
    await addProviderAndChat({ window, electronApp, provider: key.provider, apiKey: process.env[key.env] as string, demoFolder, shot, openSection });
  });
});
