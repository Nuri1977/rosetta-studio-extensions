'use strict';
// Recorded Clerk Backend API v1 for the tests, written by hand in the shape of
// Clerk's API documentation (clerk.com/docs/reference/backend-api); NOT
// captured from a real account. Every name and address in it is made up.
//
// Bearer secret key. Users and invitations are plain lists, organizations and
// memberships are { data, total_count }; all take limit and offset. Times are
// milliseconds. Errors are { errors: [{ message, long_message, code }] }.

const ORIGIN = 'https://api.clerk.com';
const KEY = 'sk_test_recorded';

const createClerkApi = () => {
  let calls = 0;
  const ms = (d) => Date.UTC(2026, 9, d, 8);
  const user = (k) => ({ object: 'user', id: `user_${String(k).padStart(3, '0')}`, external_id: null, username: `u${k}`, first_name: `First${k}`, last_name: 'Doe', primary_email_address_id: `idn_${k}`, email_addresses: [{ id: `idn_${k}`, email_address: `u${k}@example.com` }], phone_numbers: [], banned: k === 7, locked: false, two_factor_enabled: k % 2 === 0, public_metadata: { plan: k % 3 ? 'free' : 'pro' }, last_sign_in_at: ms(20), last_active_at: ms(21), created_at: ms(1 + (k % 20)), updated_at: ms(2 + (k % 20)) });
  const users = Array.from({ length: 120 }, (_, k) => user(k + 1));
  const orgs = [{ object: 'organization', id: 'org_1', name: 'Acme', slug: 'acme', members_count: 3, max_allowed_memberships: 5, admin_delete_enabled: true, public_metadata: {}, created_by: 'user_001', created_at: ms(2), updated_at: ms(3) }, { object: 'organization', id: 'org_2', name: 'Globex', slug: 'globex', members_count: 1, max_allowed_memberships: 5, admin_delete_enabled: true, public_metadata: {}, created_by: 'user_002', created_at: ms(4), updated_at: ms(4) }];
  const mem = (org, k, role) => ({ object: 'organization_membership', id: `orgmem_${org}_${k}`, role, permissions: ['org:sys_profile:read'], organization: { id: org, name: 'x' }, public_user_data: { user_id: `user_${String(k).padStart(3, '0')}`, identifier: `u${k}@example.com` }, created_at: ms(5), updated_at: ms(5) });
  const mems = { org_1: [mem('org_1', 1, 'org:admin'), mem('org_1', 3, 'org:member'), mem('org_1', 4, 'org:member')], org_2: [mem('org_2', 2, 'org:admin')] };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { errors: [{ message: 'Invalid authentication', long_message: 'The provided Clerk Secret Key is invalid.', code: 'authentication_invalid' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ message: 'Too many requests', code: 'too_many_requests' }] } };
    const lim = Number(req.query.get('limit') || 10);
    const off = Number(req.query.get('offset') || 0);
    const cut = (l) => l.slice(off, off + lim);
    if (req.path === '/v1/users/count') return { json: { object: 'total_count', total_count: users.length } };
    if (req.path === '/v1/users') return { json: cut(users) };
    if (req.path === '/v1/organizations') return { json: { data: cut(orgs), total_count: orgs.length } };
    const m = req.path.match(/^\/v1\/organizations\/(org_\d)\/memberships$/);
    if (m) return { json: { data: cut(mems[m[1]]), total_count: mems[m[1]].length } };
    if (req.path === '/v1/invitations') return { json: cut([{ object: 'invitation', id: 'inv_1', email_address: 'new1@example.com', status: 'pending', revoked: false, public_metadata: {}, expires_at: ms(30), created_at: ms(10), updated_at: ms(10) }, { object: 'invitation', id: 'inv_2', email_address: 'new2@example.com', status: 'accepted', revoked: false, public_metadata: {}, expires_at: ms(30), created_at: ms(11), updated_at: ms(12) }]) };
    if (req.path === '/v1/allowlist_identifiers') return { json: [{ object: 'allowlist_identifier', id: 'alid_1', identifier: '@example.com', identifier_type: 'domain', invitation_id: null, created_at: ms(1), updated_at: ms(1) }] };
    return { status: 404, json: { errors: [{ message: 'not found', code: 'resource_not_found' }] } };
  };
  const advance = () => { users.push(user(121)); mems.org_2.push(mem('org_2', 121, 'org:member')); };
  return { handler, key: KEY, advance };
};

module.exports = { createClerkApi, ORIGIN };
