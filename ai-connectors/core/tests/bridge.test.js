'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { checkServer, createBridge, proxyAgent } = require('../lib/bridge.js');

const TOOLS = [
  { name: 'list_commits', annotations: { readOnlyHint: true }, icons: [{ src: 'x' }] },
  { name: 'create_branch', annotations: { readOnlyHint: false } },
  { name: 'unmarked' },
  { name: 'ui_get', annotations: { readOnlyHint: true }, _meta: { ui: { visibility: ['app'] } } },
];

// A stand-in for a hosted server. `answer` may take over a request.
const setup = async (t, answer = () => null, approve = undefined) => {
  const seen = [];
  let sessions = 0;
  const server = http.createServer((request, response) => {
    let body = '';
    request.on('data', (chunk) => { body += chunk; });
    request.on('end', () => {
      const message = JSON.parse(body);
      seen.push({ message, headers: request.headers });
      const status = answer(message, request.headers);
      if (status) return response.writeHead(status).end('no');
      if (message.id === undefined) return response.writeHead(202).end();
      let result = { ok: message.params };
      if (message.method === 'initialize') {
        sessions += 1;
        response.setHeader('Mcp-Session-Id', `s${sessions}`);
        result = { protocolVersion: '2025-06-18' };
      }
      if (message.method === 'tools/list') result = { tools: TOOLS };
      response.setHeader('Content-Type', 'text/event-stream');
      return response.end(`event: message\ndata: ${JSON.stringify({ jsonrpc: '2.0', id: message.id, result })}\n\n`);
    });
  });
  await new Promise((resolve) => { server.listen(0, '127.0.0.1', resolve); });
  t.after(() => server.close());
  const hosted = { connector: 'demo', name: 'Demo', url: `http://127.0.0.1:${server.address().port}/`, headers: { Authorization: 'Bearer secret-token' } };
  const sent = [];
  const handle = createBridge({ ...hosted, approve, send: (m) => sent.push(m) });
  let id = 0;
  const ask = async (method, params) => {
    id += 1;
    await handle({ jsonrpc: '2.0', id, method, params });
    return sent.find((m) => m.id === id);
  };
  return { ask, seen, handle, sent, hosted };
};

test('sends the token and the session', async (t) => {
  const { ask, seen } = await setup(t);
  await ask('initialize', {});
  await ask('tools/list');
  assert.equal(seen[0].headers.authorization, 'Bearer secret-token');
  assert.equal(seen[1].headers['mcp-session-id'], 's1');
  assert.equal(seen[1].headers['mcp-protocol-version'], '2025-06-18');
});

test('lists the tools for the assistant and runs those that read without asking', async (t) => {
  const asked = [];
  const { ask } = await setup(t, undefined, async (question) => { asked.push(question); return false; });
  await ask('initialize', {});
  const { tools } = (await ask('tools/list')).result;
  assert.deepEqual(tools.map(({ name }) => name), ['list_commits', 'create_branch', 'unmarked']);
  assert.ok(tools.every((tool) => !tool.icons));
  assert.deepEqual((await ask('tools/call', { name: 'list_commits' })).result, { ok: { name: 'list_commits' } });
  assert.deepEqual(asked, []);
});

test('asks before a tool that may change something, and the server does not see a refused one', async (t) => {
  const asked = [];
  let allow = false;
  const { ask, seen } = await setup(t, undefined, async (question) => { asked.push(question); return allow; });
  await ask('initialize', {});
  await ask('tools/list');
  const before = seen.length;
  const call = { name: 'create_branch', arguments: { owner: 'a', repo: 'b', branch: 'c' } };
  assert.match((await ask('tools/call', call)).error.message, /did not allow create_branch/);
  assert.match((await ask('tools/call', { name: 'unmarked' })).error.message, /did not allow unmarked/);
  assert.match((await ask('tools/call', { name: 'ui_get' })).error.message, /not one of the tools of Demo/);
  assert.equal(seen.length, before);
  assert.deepEqual(asked[0], { connector: 'demo', tool: 'create_branch', args: call.arguments });
  allow = true;
  assert.deepEqual((await ask('tools/call', call)).result, { ok: call });
});

test('starts a new session when the server has forgotten the old one', async (t) => {
  const { ask } = await setup(t, (message, headers) => (message.method === 'tools/list' && headers['mcp-session-id'] === 's1' ? 404 : null));
  await ask('initialize', {});
  assert.equal((await ask('tools/list')).result.tools.length, 3);
});

test('says what is wrong with a refused token, without the token in it', async (t) => {
  const { ask, handle, sent } = await setup(t, () => 401);
  const { error } = await ask('initialize', {});
  assert.match(error.message, /refused the sign-in/);
  assert.doesNotMatch(error.message, /secret-token/);
  await handle({ jsonrpc: '2.0', method: 'notifications/initialized' });
  assert.equal(sent.length, 1);
});

test('checks a token before it is saved', async (t) => {
  const good = await setup(t);
  await checkServer({ ...good.hosted, agent: undefined });
  const bad = await setup(t, () => 401);
  await assert.rejects(checkServer({ ...bad.hosted, agent: undefined }), /Demo refused the sign-in/);
});

test('uses a proxy only where one is set for the host', () => {
  const HTTPS_PROXY = 'http://127.0.0.1:1';
  assert.equal(proxyAgent('api.example.com', {}), undefined);
  assert.equal(proxyAgent('api.example.com', { HTTPS_PROXY, NO_PROXY: 'localhost,.example.com' }), undefined);
  assert.ok(proxyAgent('api.example.com', { HTTPS_PROXY, NO_PROXY: 'other.com' }));
});
