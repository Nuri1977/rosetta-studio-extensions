'use strict';
// Recorded Keycloak Admin REST API for the tests, written by hand in the shape
// of Keycloak's Admin REST API documentation (keycloak.org/docs-api/latest/rest-api);
// NOT captured from a real server. Every user and client in it is made up.
//
// Client credentials token from /realms/:realm/protocol/openid-connect/token,
// then Bearer on /admin/realms/:realm/…. Lists are plain arrays, paged with
// first and max.

const ORIGIN = 'https://auth.example.com';
const CLIENT = 'inlet-reader';
const SECRET = 'kc_recorded_secret';
const ACCESS = 'kc_access_recorded';

const createKeycloakApi = () => {
  let calls = 0;
  let tokens = 0;
  const user = (k) => ({ id: `u-${String(k).padStart(4, '0')}`, username: `user${k}`, email: `user${k}@example.com`, firstName: `First${k}`, lastName: `Last${k}`, enabled: k % 10 !== 0, emailVerified: true, totp: false, federationLink: null, createdTimestamp: 1795000000000 + k * 1000, attributes: k === 1 ? { dept: ['sales'] } : {}, requiredActions: [] });
  const data = {
    '/admin/realms/acme/users': Array.from({ length: 205 }, (_, i) => user(i + 1)),
    '/admin/realms/acme/groups': [{ id: 'g-1', name: 'staff', path: '/staff', subGroupCount: 1, attributes: {}, realmRoles: ['employee'], subGroups: [{ id: 'g-2', name: 'it', path: '/staff/it' }] }],
    '/admin/realms/acme/clients': [{ id: 'c-1', clientId: 'portal', name: 'Portal', description: '', enabled: true, protocol: 'openid-connect', publicClient: true, bearerOnly: false, serviceAccountsEnabled: false, standardFlowEnabled: true, rootUrl: 'https://portal.example.com', baseUrl: '/', redirectUris: ['https://portal.example.com/*'] }, { id: 'c-2', clientId: CLIENT, name: '', description: 'Inlet', enabled: true, protocol: 'openid-connect', publicClient: false, bearerOnly: false, serviceAccountsEnabled: true, standardFlowEnabled: false, rootUrl: '', baseUrl: '', redirectUris: [] }],
    '/admin/realms/acme/roles': [{ id: 'r-1', name: 'employee', description: 'Staff', composite: false, clientRole: false, containerId: 'acme', attributes: {} }, { id: 'r-2', name: 'default-roles-acme', description: '${role_default-roles}', composite: true, clientRole: false, containerId: 'acme', attributes: {} }],
  };
  const handler = (req) => {
    if (req.path === '/realms/acme/protocol/openid-connect/token') {
      const b = req.body || {};
      if (b.grant_type !== 'client_credentials' || b.client_id !== CLIENT || b.client_secret !== SECRET) return { status: 401, json: { error: 'unauthorized_client', error_description: 'Invalid client or Invalid client credentials' } };
      tokens += 1;
      return { json: { access_token: ACCESS, expires_in: 300, token_type: 'Bearer', scope: 'profile email' } };
    }
    if (req.headers.authorization !== `Bearer ${ACCESS}`) return { status: 401, json: { error: 'HTTP 401 Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { error: 'Service Unavailable' } };
    if (req.path === '/admin/realms/acme/users/count') return { json: data['/admin/realms/acme/users'].length };
    const rows = data[req.path];
    if (!rows) return { status: 404, json: { error: 'Realm not found.' } };
    const first = Number(req.query.get('first') || 0);
    const max = Number(req.query.get('max') || 100);
    return { json: rows.slice(first, first + max) };
  };
  const advance = () => { data['/admin/realms/acme/users'].push(user(206)); data['/admin/realms/acme/users'][9].enabled = true; };
  return { handler, client: CLIENT, secret: SECRET, advance, tokens: () => tokens };
};

module.exports = { createKeycloakApi, ORIGIN };
