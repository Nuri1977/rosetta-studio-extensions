'use strict';
// Recorded Logto Management API for the tests, written by hand in the shape of
// Logto's documentation (docs.logto.io, openapi.logto.io); NOT captured from a
// real tenant. Every name in it is made up.
//
// An access token from POST /oidc/token (client credentials, the app ID and
// secret over HTTP Basic, resource https://<tenant>.logto.app/api, scope all),
// then Bearer on /api. Lists answer a bare array and take page and page_size
// (100 at most), with the total in the Total-Number header. Errors are
// { message, code }; one 429 on the way.

const ORIGIN = 'https://abc123.logto.app';
const APP_ID = 'recorded-m2m-app';
const APP_SECRET = 'recorded-m2m-secret';
const TOKEN = 'recorded-logto-access-token';
const DAY = 86400000;

const createLogtoApi = () => {
  let calls = 0;
  const T0 = Date.now() - 200 * DAY;
  const users = [];
  const addUser = (k) => users.push({ id: `u${String(k).padStart(11, '0')}`, username: k % 5 === 0 ? null : `user${k}`, primaryEmail: `user${k}@example.com`, primaryPhone: null, name: `User ${k}`, avatar: null, customData: { tier: k % 2 ? 'free' : 'paid' }, identities: k === 1 ? { google: { userId: 'g-1', details: {} } } : {}, lastSignInAt: k === 1 ? T0 + 100 * DAY : null, createdAt: T0 + k * DAY, updatedAt: T0 + k * DAY, profile: {}, applicationId: k === 1 ? 'app1' : null, isSuspended: k === 4, hasPassword: true, ssoIdentities: [] });
  for (let k = 1; k <= 150; k += 1) addUser(k);
  const roles = [{ id: 'role1', tenantId: 'abc123', name: 'admin', description: 'Admins', type: 'User', isDefault: false, usersCount: 2, featuredUsers: [], applicationsCount: 0, featuredApplications: [] }, { id: 'role2', tenantId: 'abc123', name: 'management', description: 'Management API access', type: 'MachineToMachine', isDefault: false, usersCount: 0, featuredUsers: [], applicationsCount: 1, featuredApplications: [] }];
  const applications = [{ id: 'app1', tenantId: 'abc123', name: 'Web', secret: 'never-read', description: null, type: 'SPA', oidcClientMetadata: { redirectUris: ['https://app.example.com/callback'], postLogoutRedirectUris: [] }, customClientMetadata: { corsAllowedOrigins: [] }, protectedAppMetadata: null, isThirdParty: false, createdAt: T0 }, { id: APP_ID, tenantId: 'abc123', name: 'Inlet', secret: 'never-read', description: 'Reads the tenant', type: 'MachineToMachine', oidcClientMetadata: { redirectUris: [], postLogoutRedirectUris: [] }, customClientMetadata: {}, protectedAppMetadata: null, isThirdParty: false, createdAt: T0 + DAY }];
  const organizations = [{ id: 'org1', tenantId: 'abc123', name: 'Acme Inc', description: null, customData: { plan: 'team' }, isMfaRequired: false, branding: {}, createdAt: T0 + 2 * DAY }];
  const page = (rows, q) => {
    const size = Math.min(Number(q.get('page_size') || 20), 100);
    const p = Number(q.get('page') || 1);
    return { headers: { 'total-number': String(rows.length) }, json: rows.slice((p - 1) * size, p * size) };
  };
  const handler = (req) => {
    if (req.path === '/oidc/token') {
      const body = req.body || {};
      const basic = `Basic ${Buffer.from(`${APP_ID}:${APP_SECRET}`).toString('base64')}`;
      if (req.method !== 'POST' || body.grant_type !== 'client_credentials') return { status: 400, json: { error: 'unsupported_grant_type', error_description: 'unsupported grant_type requested' } };
      if (req.headers.authorization !== basic) return { status: 401, json: { error: 'invalid_client', error_description: 'client authentication failed' } };
      if (body.resource !== `${ORIGIN}/api` || body.scope !== 'all') return { status: 400, json: { error: 'invalid_target', error_description: 'resource indicator is missing, or unknown' } };
      return { json: { access_token: TOKEN, expires_in: 3600, token_type: 'Bearer', scope: 'all' } };
    }
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'Authorization header is missing or invalid.', code: 'auth.authorization_header_missing' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests.', code: 'request.too_many_requests' } };
    const lists = { '/api/users': users, '/api/roles': roles, '/api/applications': applications, '/api/organizations': organizations };
    if (lists[req.path]) return page(lists[req.path], req.query);
    return { status: 404, json: { message: 'Not found.', code: 'entity.not_found' } };
  };
  return { appId: APP_ID, appSecret: APP_SECRET, handler, advance: () => addUser(151) };
};

module.exports = { createLogtoApi, ORIGIN };
