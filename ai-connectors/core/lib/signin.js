'use strict';
// Signs the user in to a hosted MCP server in their own browser, as the MCP
// specification describes it: the server says where to sign in, the core
// registers itself there, the browser opens, and the answer comes back to an
// address on this computer (OAuth 2.0 with PKCE). No key to copy, and no
// change in Studio.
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
    headers: { Accept: 'application/json', ...headers, ...(body ? { 'Content-Length': Buffer.byteLength(body) } : {}) },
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
  const named = /resource_metadata="([^"]+)"/.exec(refused.headers['www-authenticate'] || '');
  const server = new URL(serverUrl);
  const resource = await getJson(named ? named[1] : `${server.origin}/.well-known/oauth-protected-resource${server.pathname}`);
  if (resource.resource !== serverUrl) throw new Error(`The sign-in at ${server.hostname} is for another server`);
  const issuer = (resource.authorization_servers || [])[0] || server.origin;
  const at = new URL(issuer);
  const meta = await getJson(`${at.origin}/.well-known/oauth-authorization-server${at.pathname.replace(/\/$/, '')}`);
  if (meta.issuer !== issuer) throw new Error(`The sign-in at ${at.hostname} gives another name for itself`);
  if (!(meta.code_challenge_methods_supported || []).includes('S256')) throw new Error(`${at.hostname} has no safe way to sign in (PKCE)`);
  if (!meta.registration_endpoint) throw new Error(`${at.hostname} does not let an app register itself`);
  [meta.authorization_endpoint, meta.token_endpoint, meta.registration_endpoint].forEach(secureUrl);
  return meta;
};

const page = (title, text) => `<!doctype html><meta charset="utf-8"><title>${title}</title><body style="font:16px system-ui;margin:20vh auto;max-width:28em;text-align:center"><h1 style="font-size:1.4em">${title}</h1><p>${text}</p>`;

// Waits on this computer for the browser to come back with the answer.
const listenForAnswer = async ({ state, issuer, needsIssuer }) => {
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
    if (query.has('iss') ? query.get('iss') !== issuer : needsIssuer) problem = 'The answer came from another sign-in server';
    else if (query.get('error')) problem = query.get('error') === 'access_denied' ? 'The sign-in was refused in the browser' : 'The sign-in failed in the browser';
    else if (!query.get('code')) problem = 'The sign-in gave no answer';
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'close' });
    response.end(problem ? page('Not signed in', `${problem}. Go back to Rosetta Studio to try again.`) : page('Almost done', 'You can close this tab and go back to Rosetta Studio.'));
    if (problem) settle.reject(new Error(problem));
    else settle.resolve(query.get('code'));
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  return {
    redirect: `http://127.0.0.1:${server.address().port}/callback`,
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
  account: tokens.workspace_name || before.account || '',
});

const askForTokens = async (endpoint, fields) => {
  const { status, json } = await send(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(fields).toString(),
  });
  if (status === 200 && json && json.access_token) return json;
  const code = json && json.error;
  // The server's own text may repeat what it was sent, so only its code is told.
  throw Object.assign(new Error(`The sign-in was not accepted (${/^[a-z_]+$/.test(code) ? code : status})`), { over: code === 'invalid_grant' || code === 'invalid_client' });
};

// Opens the browser and returns at once: `done` resolves to what is kept of
// the sign-in, and `cancel` ends the wait.
const startSignIn = async ({ url, openBrowser, waitMs = WAIT_MS }) => {
  const meta = await discover(url);
  const state = random();
  const verifier = random();
  const listener = await listenForAnswer({ state, issuer: meta.issuer, needsIssuer: meta.authorization_response_iss_parameter_supported === true });
  let timer;
  const run = async () => {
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
    const target = new URL(meta.authorization_endpoint);
    Object.entries({
      response_type: 'code',
      client_id: clientId,
      redirect_uri: listener.redirect,
      resource: url,
      state,
      code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'),
      code_challenge_method: 'S256',
    }).forEach(([key, value]) => target.searchParams.set(key, value));
    timer = setTimeout(() => listener.fail('Nobody signed in within 10 minutes'), waitMs);
    await openBrowser(target.href);
    const code = await listener.answer;
    const tokens = await askForTokens(meta.token_endpoint, {
      grant_type: 'authorization_code', code, client_id: clientId, redirect_uri: listener.redirect, code_verifier: verifier, resource: url,
    });
    return kept(tokens, { clientId, tokenEndpoint: meta.token_endpoint, resource: url });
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
const renew = async (signIn) => {
  if (!signIn.refresh) throw Object.assign(new Error('The sign-in has run out'), { over: true });
  return kept(await askForTokens(signIn.tokenEndpoint, {
    grant_type: 'refresh_token', refresh_token: signIn.refresh, client_id: signIn.clientId, resource: signIn.resource,
  }), signIn);
};

const runsOut = (signIn) => !!signIn.expiresAt && signIn.expiresAt - Date.now() < RENEW_BEFORE_MS;

module.exports = { discover, renew, runsOut, startSignIn };
