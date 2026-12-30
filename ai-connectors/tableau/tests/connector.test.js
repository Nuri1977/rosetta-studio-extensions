'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const http = require('node:http');
const path = require('node:path');
const readline = require('node:readline');
const { missingSettings, validateDefinition } = require('../../core/lib/connectors');
const definition = require('../connector.json');
const extension = require('../main');

test('the core accepts the definition, and asks for what it needs', () => {
  assert.deepEqual(validateDefinition(definition), []);
  assert.deepEqual(missingSettings(definition, {}), ['Tableau address', 'Name of the token', 'Personal access token']);
  assert.deepEqual(missingSettings(definition, { server: 's', tokenName: 'n', token: 't' }), []);
});

test('the included server starts, and has only tools that read', async (t) => {
  // Just enough of Tableau for the server to start.
  const answers = {
    serverinfo: { serverInfo: { productVersion: { value: '2026.3.0', build: '20263.1' }, restApiVersion: '3.30' } },
    signin: { credentials: { site: { id: 's', contentUrl: '' }, user: { id: 'u' }, token: 't' } },
    mcp: { mcpSiteSettings: { settings: [] } },
  };
  const tableau = http.createServer((request, response) => {
    const answer = answers[request.url.split('/').pop()];
    response.writeHead(answer ? 200 : 404, { 'Content-Type': 'application/json' }).end(JSON.stringify(answer || {}));
  });
  await new Promise((resolve) => { tableau.listen(0, '127.0.0.1', resolve); });
  t.after(() => tableau.close());
  const { script, env } = definition.server;
  const child = spawn(process.execPath, [path.join(__dirname, '..', script)], {
    env: { PATH: process.env.PATH, ...env, SERVER: `http://127.0.0.1:${tableau.address().port}`, SITE_NAME: '', PAT_NAME: 'n', PAT_VALUE: 'v' },
    stdio: ['pipe', 'pipe', 'ignore'],
  });
  t.after(() => child.kill());
  const lines = readline.createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  const send = (message) => child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`);
  const answerTo = async (id) => {
    for (;;) {
      const message = JSON.parse((await lines.next()).value); // eslint-disable-line no-await-in-loop
      if (message.id === id) return message.result;
    }
  };
  send({ id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } } });
  assert.ok((await answerTo(1)).serverInfo);
  send({ method: 'notifications/initialized' });
  send({ id: 2, method: 'tools/list' });
  const { tools } = await answerTo(2);
  assert.deepEqual(tools.map((tool) => tool.name).sort(), env.INCLUDE_TOOLS.split(',').sort());
  assert.deepEqual(tools.filter((tool) => tool.annotations?.readOnlyHint !== true), []);
});

test('plugs into the core, and says so when the core is missing', () => {
  const subscriptions = [];
  const registered = [];
  const activate = (exported) => extension.activate({ subscriptions, extensions: { getExports: () => exported } });
  activate({ registerConnector: (def) => { registered.push(def.id); return { dispose() {} }; } });
  assert.deepEqual(registered, ['tableau']);
  assert.equal(subscriptions.length, 1);
  assert.throws(() => activate(undefined), /Install it and switch it on/);
});
