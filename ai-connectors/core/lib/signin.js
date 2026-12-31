'use strict';
// Signs the user in to a hosted MCP server in their own browser, as the MCP
// specification describes it: the server says where to sign in, the core
// registers itself there, the browser opens, and the answer comes back to an
// address on this computer (OAuth 2.0 with PKCE). No key to copy, and no
// change in Studio.
//
// GitHub and Google do not let an app register itself. There the connector
// says where to sign in, and the user gives the client ID of an app of their
// own. With a `deviceUrl` the user types a short code in the browser instead
// of being sent back (OAuth 2.0 device flow), which needs no client secret.
const crypto = require('node:crypto');
const http = require('node:http');
const https = require('node:https');
const { proxyAgent } = require('./bridge');

const CLIENT_NAME = 'Rosetta Studio';
const TIMEOUT_MS = 30000;
const WAIT_MS = 10 * 60 * 1000;
const RENEW_BEFORE_MS = 5 * 60 * 1000;

const random = () => crypto.randomBytes(32).toString('base64url');

// Everything but a sign-in server on this computer (the tests) needs https.
const secureUrl = (address) => {
  const url = new URL(address);
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && url.hostname === '127.0.0.1')) throw new Error(`Not a safe address to sign in at: ${url.origin}`);
  return url;
};

const send = (address, { method = 'GET', headers = {}, body } = {}) => new Promise((resolve, reject) => {
  const url = secureUrl(address);
  const request = (url.protocol === 'http:' ? http : https).request(url, {
    method,
    agent: url.protocol === 'http:' ? undefined : proxyAgent(url.hostname),
    timeout: TIMEOUT_MS,
    headers: { Accept: 'application/json', 'User-Agent': 'Rosetta-Studio', ...headers, ...(body ? { 'Content-Length': Buffer.byteLength(body) } : {}) },
  }, (response) => {
    const chunks = [];
    response.on('data', (chunk) => chunks.push(chunk));
    response.on('error', reject);
    response.on('end', () => {
      let json = null;
      try {
        json = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      } catch { /* the caller looks at the status */ }
      resolve({ status: response.statusCode, headers: response.headers, json });
    });
  });
  request.on('timeout', () => request.destroy(new Error(`${url.hostname} did not answer in time`)));
  request.on('error', reject);
  request.end(body);
});

const getJson = async (address) => {
  const { status, json } = await send(address);
  if (status !== 200 || !json) throw new Error(`${new URL(address).hostname} did not say how to sign in (${status})`);
  return json;
};

// Where to sign in to an MCP server: RFC 9728, then RFC 8414.
const discover = async (serverUrl) => {
  const refused = await send(serverUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  const challenge = refused.headers['www-authenticate'] || '';
  const named = /resource_metadata="([^"]+)"/.exec(challenge);
  const server = new URL(serverUrl);
  const about = named ? named[1] : `${server.origin}/.well-known/oauth-protected-resource${server.pathname.replace(/\/$/, '')}`;
  // Servers of the first MCP specification do not have that page: they sign in
  // users themselves.
  const older = !named && (await send(about)).status === 404;
  const resource = older ? { resource: server.href } : await getJson(about);
  // Its name for itself may be the whole address or a part of it, such as
  // the site, as long as this server lies within it.
  const within = new URL(resource.resource || 'about:blank');
  const folder = (path) => (path.endsWith('/') ? path : `${path}/`);
  if (within.origin !== server.origin || !folder(server.pathname).startsWith(folder(within.pathname))) throw new Error(`The sign-in at ${server.hostname} is for another server`);
  const issuer = (resource.authorization_servers || [])[0] || server.origin;
  const at = new URL(issuer);
  const meta = await getJson(`${at.origin}/.well-known/oauth-authorization-server${at.pathname.replace(/\/$/, '')}`);
  if (meta.issuer !== issuer) throw new Error(`The sign-in at ${at.hostname} gives another name for itself`);
  if (!(meta.code_challenge_methods_supported || []).includes('S256')) throw new Error(`${at.hostname} has no safe way to sign in (PKCE)`);
  if (!meta.registration_endpoint) throw new Error(`${at.hostname} does not let an app register itself`);
  [meta.authorization_endpoint, meta.token_endpoint, meta.registration_endpoint].forEach(secureUrl);
  // What the server says it needs, in the order of the MCP specification.
  const asked = /(?:^|[\s,])scope="([^"]*)"/.exec(challenge);
  return { ...meta, resource: resource.resource, scope: asked ? asked[1] : (resource.scopes_supported || []).join(' ') };
};

// The same from the connector's own definition, for `clientId`.
const fromDefinition = ({ issuer, authorizeUrl, tokenUrl, deviceUrl }) => {
  [authorizeUrl, tokenUrl, deviceUrl].filter(Boolean).forEach(secureUrl);
  return { issuer, authorization_endpoint: authorizeUrl, token_endpoint: tokenUrl, device_endpoint: deviceUrl };
};

const page = (title, text) => `<!doctype html><meta charset="utf-8"><title>${title}</title><body style="font:16px system-ui;margin:20vh auto;max-width:28em;text-align:center"><h1 style="font-size:1.4em">${title}</h1><p>${text}</p>`;

// Waits on this computer for the browser to come back with the answer.
// With a `port` the address is always the same, for services that only send
// the browser back to an address the user wrote down there.
const listenForAnswer = async ({ state, issuer, needsIssuer, port }) => {
  let settle;
  const answer = new Promise((resolve, reject) => { settle = { resolve, reject }; });
  answer.catch(() => undefined); // it may fail before anyone waits for it
  const server = http.createServer((request, response) => {
    const url = new URL(request.url, 'http://127.0.0.1');
    const query = url.searchParams;
    // Anything on this computer can call this address; only the browser that
    // was sent to sign in knows the state, so the rest changes nothing.
    if (request.method !== 'GET' || url.pathname !== '/callback' || query.get('state') !== state) {
      response.writeHead(404).end();
      return;
    }
    let problem = null;
    if (query.has('iss') && issuer ? query.get('iss') !== issuer : needsIssuer) problem = 'The answer came from another sign-in server';
    else if (query.get('error')) problem = query.get('error') === 'access_denied' ? 'The sign-in was refused in the browser' : 'The sign-in failed in the browser';
    else if (!query.get('code')) problem = 'The sign-in gave no answer';
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'close' });
    response.end(problem ? page('Not signed in', `${problem}. Go back to Rosetta Studio to try again.`) : page('Almost done', 'You can close this tab and go back to Rosetta Studio.'));
    if (problem) settle.reject(new Error(problem));
    else settle.resolve(query.get('code'));
  });
  await new Promise((resolve, reject) => {
    server.once('error', (error) => reject(error.code === 'EADDRINUSE' ? new Error(`Another program uses port ${port}, which the sign-in needs. Close it and try again`) : error));
    server.listen(port || 0, '127.0.0.1', resolve);
  });
  return {
    redirect: `http://${port ? 'localhost' : '127.0.0.1'}:${server.address().port}/callback`,
    answer,
    fail: (message) => settle.reject(new Error(message)),
    close: () => server.close(),
  };
};

// What is kept of a sign-in. `token` and `refresh` are secrets.
const kept = (tokens, before) => ({
  token: tokens.access_token,
  refresh: tokens.refresh_token || before.refresh || '',
  expiresAt: tokens.expires_in ? Date.now() + Number(tokens.expires_in) * 1000 : null,
  clientId: before.clientId,
  tokenEndpoint: before.tokenEndpoint,
  resource: before.resource,
  // Tells this sign-in from a later one with the same client ID.
  session: before.session || crypto.randomUUID(),
  account: tokens.workspace_name || before.account || '',
});

// These need a new sign-in; anything else may work a moment later.
const OVER = ['invalid_grant', 'invalid_client', 'unauthorized_client', 'bad_refresh_token', 'incorrect_client_credentials'];

const given = (fields) => Object.fromEntries(Object.entries(fields).filter(([, value]) => value));

const askForTokens = async (endpoint, fields) => {
  const { status, json } = await send(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(given(fields)).toString(),
  });
  if (status === 200 && json && json.access_token) return json;
  const code = json && json.error;
  // The server's own text may repeat what it was sent, so only its code is told.
  throw Object.assign(new Error(`The sign-in was not accepted (${/^[a-z_]+$/.test(code) ? code : status})`), { over: OVER.includes(code), code });
};

// Asks for a code that the user types in the browser, then asks again and
// again whether they did. Same result as startSignIn, and the `code`.
const startWithCode = async ({ meta, own, openBrowser, waitMs, stepMs }) => {
  const asked = await send(meta.device_endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(given({ client_id: own.clientId, scope: own.scopes.join(' ') })).toString(),
  });
  const answer = asked.json || {};
  if (!answer.device_code || !answer.user_code || !answer.verification_uri) {
    throw new Error(answer.error === 'device_flow_disabled' ? 'Switch on "Device Flow" in the settings of your app, then try again' : `The client ID was not accepted (${asked.status})`);
  }
  const page = secureUrl(answer.verification_uri).href;
  let stop;
  const stopped = new Promise((_resolve, reject) => { stop = (message) => reject(new Error(message)); });
  stopped.catch(() => undefined);
  let timer;
  const run = async () => {
    await openBrowser(page);
    const end = Date.now() + Math.min(waitMs, (Number(answer.expires_in) || 900) * 1000);
    let every = Number(answer.interval) || 5;
    for (;;) {
      /* eslint-disable no-await-in-loop */
      const pause = new Promise((resolve) => { timer = setTimeout(resolve, every * stepMs); });
      await Promise.race([pause, stopped]);
      if (Date.now() > end) throw new Error('Nobody signed in before the code ran out');
      try {
        const tokens = await askForTokens(meta.token_endpoint, { grant_type: 'urn:ietf:params:oauth:grant-type:device_code', device_code: answer.device_code, client_id: own.clientId });
        return kept(tokens, { clientId: own.clientId, tokenEndpoint: meta.token_endpoint });
      } catch (error) {
        if (error.code === 'slow_down') every += 5;
        else if (error.code === 'access_denied') throw new Error('The sign-in was refused in the browser');
        else if (error.code === 'expired_token') throw new Error('Nobody signed in before the code ran out');
        else if (error.code !== 'authorization_pending') throw error;
      }
      /* eslint-enable no-await-in-loop */
    }
  };
  const done = run().finally(() => clearTimeout(timer));
  done.catch(() => undefined);
  return { done, code: answer.user_code, cancel: () => stop('The sign-in was cancelled') };
};

// Opens the browser and returns at once: `done` resolves to what is kept of
// the sign-in, and `cancel` ends the wait. `own` is the connector's `signIn`
// with the user's `clientId` in it, or null where the app registers itself.
const startSignIn = async ({ url, own = null, openBrowser, waitMs = WAIT_MS, stepMs = 1000 }) => {
  const meta = own ? fromDefinition(own) : await discover(url);
  if (own && own.deviceUrl) return startWithCode({ meta, own, openBrowser, waitMs, stepMs });
  const state = random();
  const verifier = random();
  const listener = await listenForAnswer({ state, issuer: meta.issuer, needsIssuer: meta.authorization_response_iss_parameter_supported === true, port: own && own.port });
  let timer;
  const register = async () => {
    const registered = await send(meta.registration_endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_name: CLIENT_NAME,
        redirect_uris: [listener.redirect],
        grant_types: ['authorization_code', 'refresh_token'],
        response_types: ['code'],
        token_endpoint_auth_method: 'none',
      }),
    });
    const clientId = registered.json && registered.json.client_id;
    if (!clientId) throw new Error(`${new URL(url).hostname} did not register Rosetta Studio (${registered.status})`);
    return clientId;
  };
  const run = async () => {
    const clientId = own ? own.clientId : await register();
    const resource = own ? '' : meta.resource;
    const target = new URL(meta.authorization_endpoint);
    Object.entries(given({
      ...(own ? { ...own.params, scope: own.scopes.join(' ') } : { scope: meta.scope }),
      response_type: 'code',
      client_id: clientId,
      redirect_uri: listener.redirect,
      resource,
      state,
      code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'),
      code_challenge_method: 'S256',
    })).forEach(([key, value]) => target.searchParams.set(key, value));
    timer = setTimeout(() => listener.fail('Nobody signed in within 10 minutes'), waitMs);
    await openBrowser(target.href);
    const code = await listener.answer;
    const tokens = await askForTokens(meta.token_endpoint, {
      grant_type: 'authorization_code', code, client_id: clientId, redirect_uri: listener.redirect, code_verifier: verifier, resource, client_secret: own && own.clientSecret,
    });
    // Google lets the user leave out a permission.
    const allowed = tokens.scope && own ? tokens.scope.split(/[ ,]+/) : null;
    if (allowed && !own.scopes.every((scope) => allowed.includes(scope))) throw new Error('Not everything was allowed in the browser. Sign in again and tick every box');
    return kept(tokens, { clientId, tokenEndpoint: meta.token_endpoint, resource });
  };
  const done = run().finally(() => {
    clearTimeout(timer);
    listener.close();
  });
  done.catch(() => undefined);
  return { done, cancel: () => listener.fail('The sign-in was cancelled') };
};

// A new token for one that runs out. An error with `over` means that the user
// has to sign in again.
const renew = async (signIn, { clientSecret } = {}) => {
  if (!signIn.refresh) throw Object.assign(new Error('The sign-in has run out'), { over: true });
  return kept(await askForTokens(signIn.tokenEndpoint, {
    grant_type: 'refresh_token', refresh_token: signIn.refresh, client_id: signIn.clientId, resource: signIn.resource, client_secret: clientSecret,
  }), signIn);
};

const runsOut = (signIn) => !!signIn.expiresAt && signIn.expiresAt - Date.now() < RENEW_BEFORE_MS;

module.exports = { discover, renew, runsOut, startSignIn };
