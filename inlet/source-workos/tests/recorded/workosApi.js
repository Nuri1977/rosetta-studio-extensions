'use strict';
// Recorded WorkOS API for the tests, written by hand in the shape of WorkOS's
// API documentation (workos.com/docs/reference); NOT captured from a real
// account. Every name and address in it is made up.
//
// Bearer API key. Lists are { object: 'list', data, list_metadata: { before,
// after } } and take limit, order and after. Errors are { message, code }.

const ORIGIN = 'https://api.workos.com';
const KEY = 'sk_test_recorded';

const createWorkosApi = () => {
  let calls = 0;
  const t = (d) => `2026-10-${String(d).padStart(2, '0')}T08:00:00.000Z`;
  const user = (k) => ({ object: 'user', id: `user_${String(k).padStart(3, '0')}`, email: `u${k}@example.com`, first_name: `First${k}`, last_name: 'Doe', email_verified: k !== 5, external_id: null, profile_picture_url: null, metadata: {}, last_sign_in_at: t(20), created_at: t(1 + (k % 20)), updated_at: t(2 + (k % 20)) });
  const users = Array.from({ length: 130 }, (_, k) => user(k + 1));
  const orgs = [{ object: 'organization', id: 'org_1', name: 'Acme', external_id: null, allow_profiles_outside_organization: false, domains: [{ id: 'od_1', domain: 'acme.example', state: 'verified' }], metadata: {}, created_at: t(1), updated_at: t(2) }, { object: 'organization', id: 'org_2', name: 'Globex', external_id: 'gx', allow_profiles_outside_organization: true, domains: [], metadata: {}, created_at: t(3), updated_at: t(3) }];
  const mem = (org, k, role) => ({ object: 'organization_membership', id: `om_${org}_${k}`, user_id: `user_${String(k).padStart(3, '0')}`, organization_id: org, organization_name: org === 'org_1' ? 'Acme' : 'Globex', role: { slug: role }, status: 'active', created_at: t(4), updated_at: t(4) });
  const mems = { org_1: [mem('org_1', 1, 'admin'), mem('org_1', 2, 'member')], org_2: [mem('org_2', 3, 'admin')] };
  const list = (all, req) => {
    const lim = Number(req.query.get('limit') || 10);
    const after = req.query.get('after');
    const from = after ? all.findIndex((x) => x.id === after) + 1 : 0;
    const data = all.slice(from, from + lim);
    const more = from + lim < all.length;
    return { json: { object: 'list', data, list_metadata: { before: null, after: more ? data[data.length - 1].id : null } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { message: 'Unauthorized', code: 'unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests', code: 'rate_limit_exceeded' } };
    if (req.path === '/organizations') return list(orgs, req);
    if (req.path === '/user_management/users') return list(users, req);
    if (req.path === '/user_management/organization_memberships') {
      const org = req.query.get('organization_id');
      if (!mems[org]) return { status: 422, json: { message: 'Validation failed', code: 'invalid_request_parameters' } };
      return list(mems[org], req);
    }
    if (req.path === '/directories') return list([{ object: 'directory', id: 'directory_1', name: 'Acme Okta', domain: 'acme.example', organization_id: 'org_1', type: 'okta scim v2.0', state: 'active', created_at: t(5), updated_at: t(6) }], req);
    if (req.path === '/connections') return list([{ object: 'connection', id: 'conn_1', name: 'Acme SAML', connection_type: 'OktaSAML', organization_id: 'org_1', state: 'active', domains: [{ domain: 'acme.example' }], created_at: t(5), updated_at: t(5) }, { object: 'connection', id: 'conn_2', name: 'Globex Google', connection_type: 'GoogleOAuth', organization_id: 'org_2', state: 'inactive', domains: [], created_at: t(7), updated_at: t(7) }], req);
    return { status: 404, json: { message: 'Not Found', code: 'entity_not_found' } };
  };
  const advance = () => { users.push(user(131)); mems.org_2.push(mem('org_2', 131, 'member')); };
  return { handler, key: KEY, advance };
};

module.exports = { createWorkosApi, ORIGIN };
