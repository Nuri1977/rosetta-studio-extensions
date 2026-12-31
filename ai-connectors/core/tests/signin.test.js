'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { askForHeaders, listen } = require('../lib/approvals');
const { checkServer, createBridge } = require('../lib/bridge');
const { createConnectors, validateDefinition } = require('../lib/connectors');
const { renew, runsOut, startSignIn } = require('../lib/signin');

// A hosted MCP server with its own sign-in. It takes one token at a time, and
// a refresh token only once.
const signInServer = async (t, change = {}) => {
  const state = { access: null, refresh: null, count: 0, challenge: null, registered: null, renewals: 0, expiresIn: 3600, over: false, meta: {}, iss: true };
  Object.assign(state, change);
  const issue = () => {
    state.count += 1;
    state.access = `access-${state.count}`;
    state.refresh = `refresh-${state.count}`;
    return { access_token: state.access, refresh_token: state.refresh, expires_in: state.expiresIn, token_type: 'bearer' };
  };
  const server = http.createServer((request, response) => {
    let body = '';
    request.on('data', (chunk) => { body += chunk; });
    request.on('end', () => {
      const { origin } = state;
      const json = (status, value, headers = {}) => response.writeHead(status, { 'Content-Type': 'application/json', ...headers }).end(JSON.stringify(value));
      const url = new URL(request.url, origin);
      assert.ok(request.headers['user-agent']); // some servers refuse a request without it
      if (state.older && url.pathname.includes('protected-resource')) return json(404, {});
      if (url.pathname === '/.well-known/oauth-protected-resource/mcp') return json(200, { resource: state.resource ?? `${origin}/mcp`, authorization_servers: [origin] });
      if (url.pathname === '/.well-known/oauth-authorization-server') {
        return json(200, {
          issuer: origin, authorization_endpoint: `${origin}/authorize`, token_endpoint: `${origin}/token`, registration_endpoint: `${origin}/register`,
          code_challenge_methods_supported: ['S256'], authorization_response_iss_parameter_supported: true, ...state.meta,
        });
      }
      if (url.pathname === '/register') {
        state.registered = JSON.parse(body);
        return json(201, { client_id: 'client-1' });
      }
      if (url.pathname === '/token') {
        const fields = Object.fromEntries(new URLSearchParams(body));
        assert.equal(fields.client_id, 'client-1');
        assert.equal(fields.resource, state.resource ?? `${origin}/mcp`);
        if (fields.grant_type === 'authorization_code') {
          assert.equal(fields.code, 'the-code');
          assert.equal(crypto.createHash('sha256').update(fields.code_verifier).digest('base64url'), state.challenge);
          return json(200, { ...issue(), workspace_name: 'Acme' });
        }
        state.renewals += 1;
        if (state.over || fields.refresh_token !== state.refresh) return json(400, { error: 'invalid_grant', error_description: fields.refresh_token });
        return json(200, issue());
      }
      if (request.headers.authorization !== `Bearer ${state.access}`) return json(401, {}, { 'WWW-Authenticate': state.older ? 'Bearer realm="OAuth"' : `Bearer resource_metadata="${origin}/.well-known/oauth-protected-resource/mcp", scope="read write"` });
      const message = JSON.parse(body);
      return message.id === undefined ? response.writeHead(202).end() : json(200, { jsonrpc: '2.0', id: message.id, result: { ok: message.method } });
    });
  });
  await new Promise((resolve) => { server.listen(0, '127.0.0.1', resolve); });
  t.after(() => server.close());
  state.origin = `http://127.0.0.1:${server.address().port}`;
  // What a user does in the browser. `answer` changes what comes back.
  state.browser = (answer = {}) => async (address) => {
    const asked = new URL(address).searchParams;
    state.challenge = asked.get('code_challenge');
    state.scope = asked.get('scope');
    assert.equal(asked.get('code_challenge_method'), 'S256');
    const back = new URL(asked.get('redirect_uri'));
    Object.entries({ code: 'the-code', state: asked.get('state'), ...(state.iss ? { iss: state.origin } : {}), ...answer }).forEach(([key, value]) => value && back.searchParams.set(key, value));
    state.status = await new Promise((resolve) => { http.get(back, (r) => { r.resume(); resolve(r.statusCode); }); });
  };
  return state;
};

const signInWith = async (server, answer) => (await startSignIn({ url: `${server.origin}/mcp`, openBrowser: server.browser(answer) })).done;

test('signs in with the browser, as an app that registers itself', async (t) => {
  const server = await signInServer(t);
  const kept = await signInWith(server);
  assert.equal(kept.token, 'access-1');
  assert.equal(kept.refresh, 'refresh-1');
  assert.equal(kept.account, 'Acme');
  assert.equal(server.registered.token_endpoint_auth_method, 'none');
  assert.equal(server.scope, 'read write'); // as the server asks when it refuses
  assert.match(server.registered.redirect_uris[0], /^http:\/\/127\.0\.0\.1:\d+\/callback$/);
  assert.equal(runsOut(kept), false);
  assert.equal(runsOut({ expiresAt: Date.now() + 1000 }), true);
});

test('says when the user refuses, and takes no answer from another server', async (t) => {
  const server = await signInServer(t);
  await assert.rejects(signInWith(server, { code: null, error: 'access_denied' }), /refused in the browser/);
  await assert.rejects(signInWith(server, { iss: 'https://evil.example' }), /another sign-in server/);
  await assert.rejects(signInWith(server, { iss: null }), /another sign-in server/);
  assert.equal(server.count, 0);
});

test('an answer with the wrong state changes nothing, and the wait can end', async (t) => {
  const server = await signInServer(t);
  const url = `${server.origin}/mcp`;
  await assert.rejects((await startSignIn({ url, openBrowser: server.browser({ state: 'guess' }), waitMs: 100 })).done, /within 10 minutes/);
  assert.equal(server.status, 404);
  const started = await startSignIn({ url, openBrowser: async () => {} });
  started.cancel();
  await assert.rejects(started.done, /was cancelled/);
});

test('signs in to a server of the first MCP specification, which signs in users itself', async (t) => {
  const server = await signInServer(t, { older: true });
  const kept = await signInWith(server);
  assert.deepEqual([kept.token, kept.resource, server.scope || ''], ['access-1', `${server.origin}/mcp`, '']);
});

test('a server may name its whole site, but not another place', async (t) => {
  const server = await signInServer(t);
  server.resource = server.origin;
  assert.equal((await signInWith(server)).resource, server.origin);
  for (const other of ['https://evil.example/mcp', `${server.origin}/mc`, `${server.origin}/mcp/more`]) {
    server.resource = other;
    await assert.rejects(signInWith(server), /for another server/); // eslint-disable-line no-await-in-loop
  }
});

test('does not sign in where the server is not safe or not the right one', async (t) => {
  const start = async (meta) => { const s = await signInServer(t, { meta }); return startSignIn({ url: `${s.origin}/mcp`, openBrowser: async () => assert.fail('opened the browser') }); };
  await assert.rejects(start({ code_challenge_methods_supported: ['plain'] }), /PKCE/);
  await assert.rejects(start({ issuer: 'https://evil.example' }), /another name/);
  await assert.rejects(start({ token_endpoint: 'http://evil.example/token' }), /Not a safe address/);
});

// The core with a connector that signs in to `server`.
const setup = async (t, server, answer, settings = []) => {
  const storagePath = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-signin-'));
  const store = new Map();
  const secrets = { get: async (id, key) => store.get(`${id}-${key}`) || null, set: async (id, key, value) => { assert.ok(value); store.set(`${id}-${key}`, value); }, remove: async (id, key) => store.delete(`${id}-${key}`) };
  const servers = {};
  const commands = {};
  const slot = (box) => (id, value) => { box[id] = value; return { dispose: () => { delete box[id]; } }; };
  let listener;
  const core = createConnectors({
    storagePath, secrets, execPath: '/Studio', mcp: { addServer: slot(servers), setServerCommand: slot(commands) }, check: checkServer,
    approvals: async (id) => ({ approvals: listener.address, key: listener.keyFor(id) }),
    signIn: { start: ({ url }) => startSignIn({ url, openBrowser: server.browser(answer) }), renew, runsOut },
  });
  listener = await listen(async () => true, (id) => core.renewedHeaders(id));
  t.after(() => listener.dispose());
  const definition = { id: 'demo', name: 'Demo', signIn: true, settings, server: { url: 'https://mcp.example.com/mcp', headers: { Authorization: 'Bearer {token}' } } };
  assert.deepEqual(validateDefinition(definition), []);
  const { ready } = core.registerConnector(definition, { baseDir: '/x' });
  await ready;
  definition.server.url = `${server.origin}/mcp`; // http only here, in the tests
  // What the bridge is given when the user presses Connect.
  const connect = async () => {
    const entry = servers['ai-connectors.demo'];
    await commands['ai-connectors.demo']();
    return JSON.parse(entry.env.ROSETTA_AI_CONNECTOR);
  };
  return { core, store, storagePath, servers, connect, listener };
};

test('a sign-in switches the connector on, and its tokens are only in the keystore', async (t) => {
  const server = await signInServer(t);
  const { core, store, storagePath, servers, connect } = await setup(t, server);
  assert.equal((await core.save('demo', { enabled: true })).error, 'Sign in first');
  const view = await core.signIn('demo');
  assert.deepEqual([view.enabled, view.running, view.signIn], [true, true, { signedIn: true, account: 'Acme', optional: false }]);
  assert.doesNotMatch(JSON.stringify(view) + JSON.stringify(servers) + fs.readFileSync(path.join(storagePath, 'settings.json'), 'utf8'), /access-1|refresh-1/);
  assert.equal((await connect()).headers.Authorization, 'Bearer access-1');
  const out = await core.forget('demo');
  assert.deepEqual([out.running, out.signIn.signedIn, store.size], [false, false, 0]);
});

test('a token that runs out is renewed at the start', async (t) => {
  const server = await signInServer(t, { expiresIn: 60 });
  const { core, connect } = await setup(t, server);
  await core.signIn('demo');
  assert.equal((await connect()).headers.Authorization, 'Bearer access-2');
});

test('a token refused in a running chat is renewed once for all, and only for its own bridge', async (t) => {
  const server = await signInServer(t);
  const { core, connect, listener } = await setup(t, server);
  await core.signIn('demo');
  const { approvals, key, renews, ...given } = await connect();
  assert.equal(renews, true);
  const sent = [];
  const handle = createBridge({ ...given, send: (m) => sent.push(m), renewHeaders: () => askForHeaders(approvals, 'demo', key) });
  await handle({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
  server.access = 'gone';
  await Promise.all([2, 3, 4].map((id) => handle({ jsonrpc: '2.0', id, method: 'ping' })));
  assert.deepEqual(sent.map((m) => !!m.result), [true, true, true, true]);
  assert.equal(server.renewals, 1);
  assert.equal(await askForHeaders(approvals, 'demo', 'guess'), null);
  assert.equal(await askForHeaders(approvals, 'demo', listener.keyFor('other')), null);
  assert.equal(server.renewals, 1);
});

test('when the sign-in is over, it says to sign in again and forgets the tokens', async (t) => {
  const server = await signInServer(t);
  const { core, store, connect } = await setup(t, server);
  await core.signIn('demo');
  const { approvals, key, ...given } = await connect();
  Object.assign(server, { access: 'gone', over: true });
  const sent = [];
  const handle = createBridge({ ...given, send: (m) => sent.push(m), renewHeaders: () => askForHeaders(approvals, 'demo', key) });
  await handle({ jsonrpc: '2.0', id: 1, method: 'ping' });
  assert.equal(sent[0].error.message, 'Sign in to Demo again under Settings > AI connectors');
  assert.equal(store.size, 0);
  assert.equal((await core.list())[0].signIn.signedIn, false);
});

test('a pasted token works instead of a sign-in, and each takes the place of the other', async (t) => {
  const server = await signInServer(t);
  const { core, connect, store } = await setup(t, server, {}, [{ key: 'token', label: 'Demo token', type: 'secret' }]);
  const state = ({ running, signIn, settings }) => [running, signIn.signedIn, settings[0].isSet];
  assert.equal((await core.save('demo', { enabled: true })).error, 'Sign in first');
  assert.deepEqual(state(await core.signIn('demo')), [true, true, false]);
  await assert.rejects(core.save('demo', { values: { token: 'wrong' } }));
  assert.deepEqual(state((await core.list())[0]), [true, true, false]); // a refused token changes nothing
  server.access = 'pasted';
  assert.deepEqual(state(await core.save('demo', { values: { token: 'pasted' } })), [true, false, true]);
  const given = await connect();
  assert.deepEqual([given.headers.Authorization, given.renews, store.has('demo-tokenRefresh')], ['Bearer pasted', false, false]);
  assert.deepEqual(state(await core.signIn('demo')), [true, true, false]);
});
