'use strict';
// Recorded Ory Network admin APIs for the tests, written by hand in the shape
// of Ory's API reference (www.ory.sh/docs/reference/api); NOT captured from a
// real project. Every name in it is made up.
//
// Bearer project API key on https://<slug>.projects.oryapis.com. Lists answer
// a bare array and take page_size and page_token; the next page is the
// rel="next" link of the Link header. Errors are { error: { code, status,
// reason, message } }; one 429 on the way.

const ORIGIN = 'https://demo.projects.oryapis.com';
const KEY = 'ory_pat_recordedkey';
const DAY = 86400000;

const createOryApi = () => {
  let calls = 0;
  const T0 = Date.now() - 200 * DAY;
  const iso = (t) => new Date(t).toISOString();
  const identities = [];
  const addIdentity = (k) => identities.push({ id: `0b1c2d3e-0000-4000-8000-${String(k).padStart(12, '0')}`, schema_id: 'preset://email', schema_url: `${ORIGIN}/schemas/cHJlc2V0Oi8vZW1haWw`, state: k === 2 ? 'inactive' : 'active', state_changed_at: iso(T0 + k * DAY), traits: { email: `user${k}@example.com`, name: { first: `First${k}` } }, verifiable_addresses: [{ id: `va${k}`, value: `user${k}@example.com`, verified: k % 2 === 1, via: 'email', status: k % 2 ? 'completed' : 'pending' }], recovery_addresses: [{ id: `ra${k}`, value: `user${k}@example.com`, via: 'email' }], metadata_public: null, metadata_admin: { note: 'never read' }, organization_id: null, created_at: iso(T0 + k * DAY), updated_at: iso(T0 + k * DAY) });
  for (let k = 1; k <= 260; k += 1) addIdentity(k);
  const sessions = [1, 2].map((k) => ({ id: `5e55${k}`, active: k === 1, expires_at: iso(T0 + (30 + k) * DAY), authenticated_at: iso(T0 + k * DAY), authenticator_assurance_level: k === 1 ? 'aal2' : 'aal1', authentication_methods: [{ method: 'password', aal: 'aal1', completed_at: iso(T0 + k * DAY) }], issued_at: iso(T0 + k * DAY), identity: { id: identities[k - 1].id, schema_id: 'preset://email' }, devices: [{ id: `dev${k}`, ip_address: '203.0.113.7', user_agent: 'Mozilla/5.0', location: 'Skopje, MK' }] }));
  const clients = [{ client_id: 'c0ffee00-0000-4000-8000-000000000001', client_name: 'Reporting app', client_secret: 'never-read', owner: 'team-data', scope: 'openid offline', grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], redirect_uris: ['https://app.example.com/callback'], audience: [], token_endpoint_auth_method: 'client_secret_basic', skip_consent: false, created_at: iso(T0), updated_at: iso(T0 + DAY) }];
  const page = (rows, req) => {
    const size = Math.min(Number(req.query.get('page_size') || 250), 1000);
    const start = Number(req.query.get('page_token') || 0);
    const headers = { 'x-total-count': String(rows.length) };
    if (start + size < rows.length) headers.link = `<${req.path}?page_size=${size}&page_token=${start + size}>; rel="next"`;
    return { headers, json: rows.slice(start, start + size) };
  };
  const err = (status, reason, message) => ({ status, json: { error: { code: status, status: status === 401 ? 'Unauthorized' : 'Error', reason, message } } });
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return err(401, 'The provided API key is invalid or has expired.', 'The request could not be authorized');
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { code: 429, status: 'Too Many Requests', message: 'rate limit exceeded' } } };
    if (req.path === '/admin/identities') return page(identities, req);
    if (req.path === '/admin/sessions') return page(sessions, req);
    if (req.path === '/admin/clients') return page(clients, req);
    return err(404, 'Not found', 'The requested resource could not be found');
  };
  return { key: KEY, handler, advance: () => addIdentity(261) };
};

module.exports = { createOryApi, ORIGIN };
