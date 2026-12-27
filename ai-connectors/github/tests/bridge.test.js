const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { checkToken, createBridge, proxyAgent } = require('../bridge.js');

const TOOLS = [
  { name: 'list_commits', annotations: { readOnlyHint: true }, icons: [{ src: 'x' }] },
  { name: 'create_branch', annotations: { readOnlyHint: false } },
  { name: 'unmarked' },
  { name: 'ui_get', annotations: { readOnlyHint: true }, _meta: { ui: { visibility: ['app'] } } },
];

// A stand-in for GitHub's server. `answer` may take over a request.
const setup = async (t, answer = () => null) => {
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
  const sent = [];
  const handle = createBridge({ token: 'secret-token', url: new URL(`http://127.0.0.1:${server.address().port}/`), send: (m) => sent.push(m) });
  let id = 0;
  const ask = async (method, params) => {
    id += 1;
    await handle({ jsonrpc: '2.0', id, method, params });
    return sent.find((m) => m.id === id);
  };
  return { ask, seen, handle, sent, url: new URL(`http://127.0.0.1:${server.address().port}/`) };
};

test('asks for read-only tools and sends the token and the session', async (t) => {
  const { ask, seen } = await setup(t);
  await ask('initialize', {});
  await ask('tools/list');
  assert.equal(seen[0].headers.authorization, 'Bearer secret-token');
  assert.ok(seen.every(({ headers }) => headers['x-mcp-readonly'] === 'true'));
  assert.equal(seen[1].headers['mcp-session-id'], 's1');
  assert.equal(seen[1].headers['mcp-protocol-version'], '2025-06-18');
});

test('lists only tools that read, and refuses the others before GitHub sees them', async (t) => {
  const { ask, seen } = await setup(t);
  await ask('initialize', {});
  assert.deepEqual((await ask('tools/list')).result.tools, [{ name: 'list_commits', annotations: { readOnlyHint: true } }]);
  assert.deepEqual((await ask('tools/call', { name: 'list_commits' })).result, { ok: { name: 'list_commits' } });
  const before = seen.length;
  for (const name of ['create_branch', 'unmarked', 'ui_get']) {
    assert.match((await ask('tools/call', { name })).error.message, /not one of the read-only/); // eslint-disable-line no-await-in-loop
  }
  assert.equal(seen.length, before);
});

test('starts a new session when GitHub has forgotten the old one', async (t) => {
  const { ask } = await setup(t, (message, headers) => (message.method === 'tools/list' && headers['mcp-session-id'] === 's1' ? 404 : null));
  await ask('initialize', {});
  assert.equal((await ask('tools/list')).result.tools.length, 1);
});

test('says what is wrong with a refused token, without the token in it', async (t) => {
  const { ask, handle, sent } = await setup(t, () => 401);
  const { error } = await ask('initialize', {});
  assert.match(error.message, /refused the token/);
  assert.doesNotMatch(error.message, /secret-token/);
  await handle({ jsonrpc: '2.0', method: 'notifications/initialized' });
  assert.equal(sent.length, 1);
});

test('checks a token before it is saved', async (t) => {
  const good = await setup(t);
  await checkToken('x', { url: good.url, agent: undefined });
  const bad = await setup(t, () => 401);
  await assert.rejects(checkToken('x', { url: bad.url, agent: undefined }), /refused the token/);
});

test('uses a proxy only where one is set for the host', () => {
  const HTTPS_PROXY = 'http://127.0.0.1:1';
  assert.equal(proxyAgent('api.example.com', {}), undefined);
  assert.equal(proxyAgent('api.example.com', { HTTPS_PROXY, NO_PROXY: 'localhost,.example.com' }), undefined);
  assert.ok(proxyAgent('api.example.com', { HTTPS_PROXY, NO_PROXY: 'other.com' }));
});
