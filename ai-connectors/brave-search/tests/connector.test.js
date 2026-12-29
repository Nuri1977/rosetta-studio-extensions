'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');
const readline = require('node:readline');
const { missingSettings, validateDefinition } = require('../../core/lib/connectors');
const definition = require('../connector.json');
const extension = require('../main');

test('the core accepts the definition, and asks for the key', () => {
  assert.deepEqual(validateDefinition(definition), []);
  assert.deepEqual(missingSettings(definition, {}), ['Brave Search API key']);
  assert.deepEqual(missingSettings(definition, { apiKey: 'k' }), []);
});

test('the included server starts, and all its tools only read', async (t) => {
  const child = spawn(process.execPath, [path.join(__dirname, '..', definition.server.script), ...definition.server.args], { env: { ...process.env, BRAVE_API_KEY: 'k' }, stdio: ['pipe', 'pipe', 'ignore'] });
  t.after(() => child.kill());
  const lines = readline.createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  const send = (message) => child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`);
  const next = async () => JSON.parse((await lines.next()).value).result;
  send({ id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } } });
  assert.ok((await next()).serverInfo);
  send({ method: 'notifications/initialized' });
  send({ id: 2, method: 'tools/list' });
  const { tools } = await next();
  assert.ok(tools.some((tool) => tool.name === 'brave_web_search'));
  assert.deepEqual(tools.filter((tool) => tool.annotations?.readOnlyHint !== true), []);
});

test('plugs into the core, and says so when the core is missing', () => {
  const subscriptions = [];
  const registered = [];
  const activate = (exported) => extension.activate({ subscriptions, extensions: { getExports: () => exported } });
  activate({ registerConnector: (def) => { registered.push(def.id); return { dispose() {} }; } });
  assert.deepEqual(registered, ['brave-search']);
  assert.equal(subscriptions.length, 1);
  assert.throws(() => activate(undefined), /Install it and switch it on/);
});
