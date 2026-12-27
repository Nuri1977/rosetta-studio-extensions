'use strict';
// Recorded Kinde Management API for the tests, written by hand in the shape of
// Kinde's API reference (docs.kinde.com/kinde-apis/management); NOT captured
// from a real business. Every name in it is made up.
//
// An access token from POST /oauth2/token (client credentials, audience
// https://<domain>/api), then Bearer on /api/v1. Lists answer
// { code, message, <list>, next_token } and take page_size and next_token.
// Errors are { errors: [{ code, message }] }; one 429 on the way.

const ORIGIN = 'https://acme.kinde.com';
const CLIENT_ID = 'recordedkindeclient';
const CLIENT_SECRET = 'recordedkindesecret';
const TOKEN = 'recorded-kinde-access-token';
const DAY = 86400000;

const createKindeApi = () => {
  let calls = 0;
  const T0 = Date.now() - 200 * DAY;
  const iso = (t) => new Date(t).toISOString();
  const users = [];
  const addUser = (k) => users.push({ id: `kp_${String(k).padStart(8, '0')}`, provided_id: k === 1 ? 'legacy-1' : null, email: `user${k}@example.com`, username: null, last_name: `Last${k}`, first_name: `First${k}`, is_suspended: k === 5, picture: null, total_sign_ins: k, failed_sign_ins: k === 1 ? 2 : 0, last_signed_in: iso(T0 + (k + 1) * DAY), created_on: iso(T0 + k * DAY), organizations: ['org_acme'], identities: [{ type: 'email', identity: `user${k}@example.com` }] });
  for (let k = 1; k <= 210; k += 1) addUser(k);
  const organizations = [{ code: 'org_acme', name: 'Acme', handle: 'acme', is_default: true, external_id: null, is_auto_membership_enabled: false, created_on: iso(T0) }, { code: 'org_beta', name: 'Beta Ltd', handle: null, is_default: false, external_id: 'crm-22', is_auto_membership_enabled: true, created_on: iso(T0 + DAY) }];
  const roles = [{ id: 'role_1', key: 'admin', name: 'Admin', description: 'Full access', is_default_role: false }, { id: 'role_2', key: 'member', name: 'Member', description: null, is_default_role: true }];
  const applications = [{ id: 'app_web', name: 'Web app', type: 'reg' }, { id: CLIENT_ID, name: 'Inlet', type: 'm2m' }];
  const page = (key, rows, q) => {
    const size = Math.min(Number(q.get('page_size') || 10), 500);
    const start = Number(q.get('next_token') ? Buffer.from(q.get('next_token'), 'base64').toString() : 0);
    const more = start + size < rows.length;
    return { json: { code: 'OK', message: 'Success', [key]: rows.slice(start, start + size), next_token: more ? Buffer.from(String(start + size)).toString('base64') : null } };
  };
  const handler = (req) => {
    if (req.path === '/oauth2/token') {
      const body = req.body || {};
      if (req.method !== 'POST' || body.grant_type !== 'client_credentials') return { status: 400, json: { error: 'unsupported_grant_type', error_description: 'The authorization grant type is not supported.' } };
      if (body.client_id !== CLIENT_ID || body.client_secret !== CLIENT_SECRET) return { status: 401, json: { error: 'invalid_client', error_description: 'Client authentication failed.' } };
      if (body.audience !== `${ORIGIN}/api`) return { status: 400, json: { error: 'invalid_request', error_description: 'Requested audience is not allowed.' } };
      return { json: { access_token: TOKEN, expires_in: 86399, scope: 'read:users read:organizations read:roles read:applications', token_type: 'bearer' } };
    }
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 403, json: { errors: [{ code: 'TOKEN_INVALID', message: 'Invalid access token' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ code: 'TOO_MANY_REQUESTS', message: 'Too many requests' }] } };
    const lists = { '/api/v1/users': ['users', users], '/api/v1/organizations': ['organizations', organizations], '/api/v1/roles': ['roles', roles], '/api/v1/applications': ['applications', applications] };
    if (lists[req.path]) return page(...lists[req.path], req.query);
    return { status: 404, json: { errors: [{ code: 'ROUTE_NOT_FOUND', message: 'The requested API route does not exist' }] } };
  };
  return { clientId: CLIENT_ID, clientSecret: CLIENT_SECRET, handler, advance: () => addUser(211) };
};

module.exports = { createKindeApi, ORIGIN };
