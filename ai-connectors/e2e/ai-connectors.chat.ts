/**
 * The key-dependent part of the AI connectors app test: adds an AI provider
 * with a key from the environment and has the assistant use the Local files
 * connector in a chat. Imported by ai-connectors.spec.ts only when
 * GEMINI_API_KEY or NVIDIA_NIM_API_KEY is set.
 *
 * The key is put into the field with a page script, not typed, so it is not
 * written into Playwright's action log; run with tracing off (the GitHub
 * workflow does) so it is not in a trace either. The provider dialog is never
 * screenshotted.
 */

import { ElectronApplication, Page, expect } from '@playwright/test';

type Options = {
  window: Page;
  electronApp: ElectronApplication;
  provider: string;
  apiKey: string;
  demoFolder: string;
  shot: (window: Page, name: string) => Promise<void>;
  openSection: (window: Page, label: string) => Promise<void>;
};

const PROVIDERS: Record<string, { type: RegExp; name: string; keyLabel: RegExp; baseUrl?: string; model: RegExp[] }> = {
  gemini: { type: /^Google Gemini/, name: 'Gemini', keyLabel: /Google AI API Key/, model: [/gemini-2\.5-flash$/, /flash/i, /gemini/i] },
  nvidia: {
    type: /^OpenAI Compatible/,
    name: 'NVIDIA NIM',
    keyLabel: /API Key/,
    baseUrl: 'https://integrate.api.nvidia.com/v1',
    model: [/llama-3\.3-70b-instruct/, /llama-3\.1-70b-instruct/, /instruct/i],
  },
};

// Sets an input's value the way React notices, without the value passing
// through Playwright's action log.
const setSecretValue = async (window: Page, label: RegExp, value: string) => {
  const input = window.getByLabel(label).first();
  await input.evaluate((el, v) => {
    const proto = Object.getPrototypeOf(el);
    const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    setter?.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
};

export const addProviderAndChat = async ({ window, provider, apiKey, demoFolder, shot, openSection }: Options) => {
  const spec = PROVIDERS[provider];

  // 5a. Settings > AI Settings > Providers > Add Provider.
  await openSection(window, 'AI Settings');
  await window.getByRole('tab', { name: 'Providers' }).click();
  await window.getByRole('button', { name: 'Add Provider' }).first().click();
  const dialog = window.getByRole('dialog');
  // The Provider Type list is the dialog's first drop-down.
  await dialog.getByRole('combobox').first().click();
  await window.getByRole('option', { name: spec.type }).first().click();
  await dialog.getByLabel('Provider Name').fill(spec.name);
  await setSecretValue(window, spec.keyLabel, apiKey);
  if (spec.baseUrl) await dialog.getByLabel('Base URL').fill(spec.baseUrl);

  // Test Connection checks the key and fills the model list.
  const testButton = dialog.getByRole('button', { name: /Test Connection/ });
  if (await testButton.isEnabled().catch(() => false)) {
    await testButton.click();
    await window.waitForTimeout(6000);
  }
  const modelSelect = dialog.getByRole('combobox').last();
  if (await modelSelect.count()) {
    await modelSelect.click();
    const options = window.getByRole('option');
    await options.first().waitFor({ timeout: 30000 }).catch(() => undefined);
    const names = await options.allInnerTexts();
    const pick = spec.model.map((re) => names.findIndex((n) => re.test(n.split('\n')[0]))).find((i) => i >= 0);
    if (pick !== undefined) await options.nth(pick).click();
    else await window.keyboard.press('Escape');
  }
  await dialog.getByRole('button', { name: /Create Provider/ }).click();
  await expect(dialog).toBeHidden({ timeout: 30000 });
  // A new provider starts switched off; switch it on for the chat.
  const activate = window.getByLabel('Set active').first();
  await expect(activate).toBeVisible({ timeout: 30000 });
  await activate.click();
  await expect(window.getByLabel('Active — click to deactivate').first()).toBeVisible({ timeout: 30000 });
  await shot(window, '05-ai-provider-added.png');

  // 5b. The AI workspace: ask the assistant to use the connector. Studio
  // first offers its agent memory; answer "keep it off" ahead of time.
  await window.evaluate(() => globalThis.localStorage.setItem('dbt-studio-second-brain-consent', 'false'));
  await window.locator('[data-testid="nav-item-ai-workspace"]').click();
  // First visit: Studio offers its agent memory; keep it off for the test.
  const keepOff = window.getByRole('button', { name: 'Keep memory off' });
  await keepOff
    .waitFor({ state: 'visible', timeout: 15000 })
    .then(() => keepOff.click())
    .catch(() => undefined);
  const editor = window.locator('.ProseMirror').last();
  await expect(editor).toBeVisible({ timeout: 30000 });
  await editor.click();
  await window.keyboard.type(
    `Use the Local files connector (its directory_tree or list_directory tool) on the folder ${demoFolder} and list every .sql file in it with its path.`,
  );
  await window.keyboard.press('Enter');

  // Approve tool calls if Studio asks, and wait for the answer to name a
  // file that only the connector could have found.
  const deadline = Date.now() + Number(process.env.AI_CONNECTORS_CHAT_WAIT_MS || 240000);
  const answer = window.getByText(/stg_customers\.sql/).first();
  while (Date.now() < deadline) {
    if (await answer.isVisible().catch(() => false)) break;
    if (await window.getByText('Authentication Failed').first().isVisible().catch(() => false)) {
      await shot(window, '06-ai-agent-error.png');
      throw new Error(`The ${spec.name} provider refused the key (Authentication Failed). Check the secret's value.`);
    }
    const approve = window.getByRole('button', { name: /^(Allow|Approve|Run|Yes|Continue)\b/ }).first();
    if (await approve.isVisible().catch(() => false)) await approve.click().catch(() => undefined);
    await window.waitForTimeout(2000);
  }
  await expect(answer).toBeVisible({ timeout: 5000 });
  await window.waitForTimeout(2000);
  await shot(window, '06-ai-agent-used-local-files.png');
};
