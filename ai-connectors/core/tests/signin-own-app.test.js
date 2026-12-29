'use strict';
// Sign-in where the app cannot register itself: with the user's own client ID.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { checkServer } = require('../lib/bridge');
const { createConnectors, validateDefinition } = require('../lib/connectors');
const { renew, startSignIn } = require('../lib/signin');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

// `answers` are what the token address says, in turn; the last one stays.
const signInServer = async (t, answers, device = {}) => {
  const asked = [];
  const server = http.createServer((request, response) => {
    let body = '';
    request.on('data', (chunk) => { body += chunk; });
    request.on('end', () => {
      const fields = Object.fromEntries(new URLSearchParams(body));
      asked.push({ path: request.url, fields });
      const answer = request.url === '/device'
        ? { device_code: 'secret-device', user_code: 'ABCD-1234', verification_uri: `${origin}/enter`, interval: 1, expires_in: 900, ...device }
        : answers.length > 1 ? answers.shift() : answers[0];
      response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(answer)); // GitHub gives errors with 200 too
    });
  });
  await new Promise((resolve) => { server.listen(0, '127.0.0.1', resolve); });
  t.after(() => server.close());
  const origin = `http://127.0.0.1:${server.address().port}`;
  return { origin, asked };
};

const byCode = (origin) => ({ clientId: 'app-1', scopes: ['repo', 'read:org'], tokenUrl: `${origin}/token`, deviceUrl: `${origin}/device` });

test('signs in with a short code, and waits as long as it is told', async (t) => {
  const { origin, asked } = await signInServer(t, [{ error: 'authorization_pending' }, { error: 'slow_down' }, { access_token: 'gho_1', scope: 'read:org,repo' }]);
  const opened = [];
  const started = await startSignIn({ url: 'https://mcp.example.com/', own: byCode(origin), openBrowser: async (url) => opened.push(url), stepMs: 5 });
  assert.equal(started.code, 'ABCD-1234');
  const kept = await started.done;
  assert.deepEqual([kept.token, kept.refresh, kept.expiresAt], ['gho_1', '', null]);
  assert.deepEqual(opened, [`${origin}/enter`]);
  assert.deepEqual(asked.map((a) => a.path), ['/device', '/token', '/token', '/token']);
  assert.deepEqual(asked[0].fields, { client_id: 'app-1', scope: 'repo read:org' });
  assert.equal(asked[1].fields.device_code, 'secret-device');
  assert.equal('client_secret' in asked[1].fields, false);
});

test('a refused, late, cancelled or switched off code sign-in is explained', async (t) => {
  const start = async (answer, device, openBrowser = async () => {}) => {
    const { origin } = await signInServer(t, [answer], device);
    return startSignIn({ url: 'https://mcp.example.com/', own: byCode(origin), openBrowser, stepMs: 5 });
  };
  await assert.rejects((await start({ error: 'access_denied' })).done, /refused in the browser/);
  await assert.rejects((await start({ error: 'expired_token' })).done, /code ran out/);
  await assert.rejects(start({}, { device_code: undefined, error: 'device_flow_disabled' }), /Switch on "Device Flow"/);
  await assert.rejects(start({}, { device_code: undefined, error: 'Not Found' }), /client ID was not accepted/);
  await assert.rejects(start({}, { verification_uri: 'file:///etc/passwd' }, async () => assert.fail('opened it')), /Not a safe address/);
  const waiting = await start({ error: 'authorization_pending' });
  waiting.cancel();
  await assert.rejects(waiting.done, /was cancelled/);
});

const byReturn = (origin) => ({ clientId: 'app-2', clientSecret: 's', scopes: ['read', 'write'], issuer: origin, authorizeUrl: `${origin}/authorize`, tokenUrl: `${origin}/token`, params: { access_type: 'offline' } });

const comeBack = async (address) => {
  const query = new URL(address).searchParams;
  const back = new URL(query.get('redirect_uri'));
  back.searchParams.set('code', 'c');
  back.searchParams.set('state', query.get('state'));
  comeBack.query = Object.fromEntries(query);
  await new Promise((resolve) => { http.get(back, (r) => { r.resume(); resolve(); }); });
};

test('signs in by coming back from the browser, and renews with the client secret', async (t) => {
  const { origin, asked } = await signInServer(t, [{ access_token: 'a1', refresh_token: 'r1', expires_in: 3600, scope: 'write read' }, { access_token: 'a2', expires_in: 3600 }]);
  const kept = await (await startSignIn({ url: 'https://mcp.example.com/', own: byReturn(origin), openBrowser: comeBack })).done;
  assert.deepEqual([comeBack.query.client_id, comeBack.query.scope, comeBack.query.access_type, comeBack.query.code_challenge_method], ['app-2', 'read write', 'offline', 'S256']);
  assert.equal(JSON.stringify(comeBack.query).includes('client_secret'), false);
  assert.equal(asked[0].fields.client_secret, 's');
  const renewed = await renew(kept, { clientSecret: 's' });
  assert.deepEqual([renewed.token, renewed.refresh, renewed.session], ['a2', 'r1', kept.session]); // Google sends no new refresh token
  assert.deepEqual([asked[1].fields.grant_type, asked[1].fields.client_secret], ['refresh_token', 's']);
  assert.equal(JSON.stringify(kept).includes('"s"'), false);
});

test('with a port, the browser always comes back to the same address', async (t) => {
  const { origin } = await signInServer(t, [{ access_token: 'a1' }]);
  const blocker = http.createServer();
  await new Promise((resolve) => { blocker.listen(0, '127.0.0.1', resolve); });
  const { port } = blocker.address();
  const start = () => startSignIn({ url: 'https://mcp.example.com/', own: { ...byReturn(origin), port }, openBrowser: comeBack });
  await assert.rejects(start(), new RegExp(`Another program uses port ${port}`));
  await new Promise((resolve) => { blocker.close(resolve); });
  assert.equal((await (await start()).done).token, 'a1');
  assert.equal(comeBack.query.redirect_uri, `http://localhost:${port}/callback`);
  assert.match(validateDefinition(definition({ ...byReturn('https://a.example'), port: 80 })).join(), /1024/);
});

test('a permission left out in the browser is not a sign-in', async (t) => {
  const { origin } = await signInServer(t, [{ access_token: 'a1', scope: 'read' }]);
  await assert.rejects((await startSignIn({ url: 'https://mcp.example.com/', own: byReturn(origin), openBrowser: comeBack })).done, /tick every box/);
});

const definition = (signIn) => ({ id: 'demo', name: 'Demo', signIn, server: { url: 'https://mcp.example.com/', headers: { Authorization: 'Bearer {token}' } }, settings: [{ key: 'clientId', type: 'text' }, { key: 'clientSecret', type: 'secret' }] });

test('a definition with its own sign-in is checked', () => {
  const good = { clientId: '{clientId}', scopes: [], tokenUrl: 'https://a.example/t', deviceUrl: 'https://a.example/d' };
  assert.deepEqual(validateDefinition(definition(good)), []);
  assert.match(validateDefinition(definition({ ...good, tokenUrl: 'http://a.example/t' })).join(), /not https/);
  assert.match(validateDefinition(definition({ ...good, clientSecret: 'written-down' })).join(), /type "secret"/);
  assert.match(validateDefinition(definition({ ...good, clientId: '{nope}' })).join(), /not a setting/);
  assert.match(validateDefinition(definition({ scopes: [] })).join(), /clientId.*tokenUrl/);
});

test('the client ID is asked for first, the code is shown, and signing out keeps the settings', async () => {
  const store = new Map();
  const slot = () => ({ dispose() {} });
  let finish;
  let own;
  const core = createConnectors({
    storagePath: fs.mkdtempSync(path.join(os.tmpdir(), 'ai-own-')), execPath: '/Studio', check: async () => {}, mcp: { addServer: slot, setServerCommand: slot },
    secrets: { get: async (id, key) => store.get(key) || null, set: async (id, key, value) => store.set(key, value), remove: async (id, key) => store.delete(key) },
    signIn: { start: async (options) => { own = options.own; return { code: 'ABCD-1234', cancel() {}, done: new Promise((resolve) => { finish = () => resolve({ token: 't', refresh: '', clientId: 'app', session: 'x' }); }) }; }, runsOut: () => false },
  });
  await core.registerConnector(definition({ clientId: '{clientId}', clientSecret: '{clientSecret}', scopes: ['a'], tokenUrl: 'https://a.example/t', authorizeUrl: 'https://a.example/a' }), { baseDir: '/x' }).ready;
  await assert.rejects(core.signIn('demo'), /Fill in the client ID and the client secret first/);
  await core.save('demo', { values: { clientId: ' app ', clientSecret: 'cs' } });
  const signedIn = core.signIn('demo');
  while (!finish) await new Promise((resolve) => { setImmediate(resolve); }); // eslint-disable-line no-await-in-loop
  assert.equal(core.signInCode('demo'), 'ABCD-1234');
  assert.deepEqual([own.clientId, own.clientSecret], ['app', 'cs']);
  finish();
  assert.equal((await signedIn).signIn.signedIn, true);
  assert.equal(core.signInCode('demo'), null);
  const out = await core.forget('demo');
  assert.deepEqual([out.enabled, out.signIn.signedIn, out.settings[0].value.trim(), out.settings[1].isSet, [...store.keys()]], [false, false, 'app', true, ['clientSecret']]);
});

test('a server that greets everyone still shows a wrong token', async (t) => {
  const server = http.createServer((request, response) => {
    let body = '';
    request.on('data', (chunk) => { body += chunk; });
    request.on('end', () => {
      const { id, method } = JSON.parse(body);
      response.writeHead(method === 'tools/list' ? 401 : 200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ jsonrpc: '2.0', id, result: { tools: [] } }));
    });
  });
  await new Promise((resolve) => { server.listen(0, '127.0.0.1', resolve); });
  t.after(() => server.close());
  await assert.rejects(checkServer({ connector: 'demo', name: 'Demo', url: `http://127.0.0.1:${server.address().port}/`, headers: { Authorization: 'Bearer x' } }), /refused/);
});
