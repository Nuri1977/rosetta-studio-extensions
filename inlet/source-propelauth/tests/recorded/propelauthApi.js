'use strict';
// Recorded PropelAuth backend API for the tests, written by hand in the shape
// of PropelAuth's API reference (docs.propelauth.com/reference/api); NOT
// captured from a real project. Every name in it is made up.
//
// Bearer backend API key on https://<auth url>/api/backend/v1. Lists answer
// { users | orgs, total_users | total_orgs, current_page, page_size,
// has_more_results } and take page_size and page_number (from 0). Times are
// seconds. Errors are plain text or { error }; one 429 on the way.

const ORIGIN = 'https://123456.propelauthtest.com';
const KEY = 'recordedpropelauthkey';
const DAY = 86400000;

const createPropelauthApi = () => {
  let calls = 0;
  const T0 = Date.now() - 200 * DAY;
  const sec = (t) => Math.floor(t / 1000);
  const users = [];
  const addUser = (k) => users.push({ user_id: `31c41c16-0000-4000-8000-${String(k).padStart(12, '0')}`, email: `user${k}@example.com`, email_confirmed: k !== 4, first_name: `First${k}`, last_name: `Last${k}`, username: null, picture_url: 'https://img.propelauth.com/default.png', locked: false, enabled: k !== 7, has_password: true, update_password_required: false, mfa_enabled: k === 1, can_create_orgs: true, created_at: sec(T0 + k * DAY), last_active_at: sec(T0 + (k + 3) * DAY), legacy_user_id: null, properties: { plan: 'trial' }, metadata: null, org_id_to_org_info: k <= 2 ? { 'org-1': { org_id: 'org-1', org_name: 'Acme', user_role: k === 1 ? 'Owner' : 'Member', inherited_user_roles_plus_current_role: [], user_permissions: [] } } : {} });
  for (let k = 1; k <= 120; k += 1) addUser(k);
  const orgs = [{ org_id: 'org-1', name: 'Acme', url_safe_org_slug: 'acme', can_setup_saml: true, is_saml_configured: false, is_saml_in_test_mode: false, max_users: 50, metadata: { crm: 'a1' }, domain: 'acme.example', domain_autojoin: true, domain_restrict: false, legacy_org_id: null, created_at: sec(T0) }, { org_id: 'org-2', name: 'Empty Co', url_safe_org_slug: 'empty-co', can_setup_saml: false, is_saml_configured: false, is_saml_in_test_mode: false, max_users: null, metadata: {}, domain: null, domain_autojoin: false, domain_restrict: false, legacy_org_id: null, created_at: sec(T0 + DAY) }];
  const page = (key, totalKey, rows, q) => {
    const size = Math.min(Number(q.get('page_size') || 10), 100);
    const p = Number(q.get('page_number') || 0);
    return { json: { [key]: rows.slice(p * size, (p + 1) * size), [totalKey]: rows.length, current_page: p, page_size: size, has_more_results: (p + 1) * size < rows.length } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { error: 'Unauthorized: invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    if (req.path === '/api/backend/v1/user/query') return page('users', 'total_users', users, req.query);
    if (req.path === '/api/backend/v1/org/query') return page('orgs', 'total_orgs', orgs, req.query);
    const m = req.path.match(/^\/api\/backend\/v1\/user\/org\/([^/]+)$/);
    if (m) return page('users', 'total_users', users.filter((u) => u.org_id_to_org_info[m[1]]), req.query);
    return { status: 404, json: { error: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => addUser(121) };
};

module.exports = { createPropelauthApi, ORIGIN };
