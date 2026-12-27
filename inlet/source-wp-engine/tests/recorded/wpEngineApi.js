'use strict';
// Recorded WP Engine Customer API v1 for the tests, written by hand in the
// shape of WP Engine's API documentation (wpengineapi.com/docs); NOT captured
// from a real account. Every name and address in it is made up.
//
// Basic sign-in with the API username and password. Lists are
// { previous, next, count, results } and take limit and offset. Errors are
// { message }.

const ORIGIN = 'https://api.wpengineapi.com';
const USER = 'api-user-1';
const PASS = 'pw-recorded';

const createWpEngineApi = () => {
  let calls = 0;
  const acc = { id: 'acc-1' };
  const inst = (k) => ({ id: `in-${String(k).padStart(3, '0')}`, name: `site${k}`, account: acc, site: { id: k % 2 ? 'site-1' : 'site-2' }, environment: k % 3 === 0 ? 'staging' : 'production', status: 'active', php_version: '8.2', cname: `site${k}.wpengine.com`, primary_domain: `site${k}.example.com`, is_multisite: false, stable_ips: [] });
  const installs = Array.from({ length: 105 }, (_, k) => inst(k + 1));
  const user = (k, role) => ({ user_id: `u${k}`, account_id: 'acc-1', first_name: `F${k}`, last_name: 'Doe', email: `u${k}@example.com`, phone: null, invite_accepted: true, mfa_enabled: k === 1, roles: role, last_owner: k === 1 });
  const users = [user(1, 'owner'), user(2, 'full')];
  const list = (all, req) => {
    const lim = Number(req.query.get('limit') || 100);
    const off = Number(req.query.get('offset') || 0);
    return { json: { previous: null, next: off + lim < all.length ? 'more' : null, count: all.length, results: all.slice(off, off + lim) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${PASS}`).toString('base64')}`) return { status: 401, json: { message: 'Bad Credentials' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Requests' } };
    if (req.path === '/v1/user') return { json: { id: 'u1', first_name: 'F1', last_name: 'Doe', email: 'u1@example.com' } };
    if (req.path === '/v1/accounts') return list([{ id: 'acc-1', name: 'Acme Hosting' }], req);
    if (req.path === '/v1/sites') return list([{ id: 'site-1', name: 'Shop', account: acc, group_name: 'Commerce', tags: ['shop'], installs: [{ id: 'in-001', environment: 'production' }] }, { id: 'site-2', name: 'Blog', account: acc, group_name: null, tags: [], installs: [] }], req);
    if (req.path === '/v1/installs') return list(installs, req);
    if (req.path === '/v1/accounts/acc-1/account_users') return list(users, req);
    const m = req.path.match(/^\/v1\/installs\/(in-\d+)\/domains$/);
    if (m) {
      const d = [{ id: `d-${m[1]}`, name: `${m[1]}.example.com`, primary: true, duplicate: false, redirects_to: [] }];
      if (m[1] === 'in-001') d.push({ id: 'd-www', name: 'www.site1.example.com', primary: false, duplicate: false, redirects_to: [{ id: 'd-in-001', name: 'in-001.example.com' }] });
      return list(d, req);
    }
    return { status: 404, json: { message: 'Not Found' } };
  };
  const advance = () => { installs.push(inst(106)); users.push(user(3, 'partial')); };
  return { handler, user: USER, pass: PASS, advance };
};

module.exports = { createWpEngineApi, ORIGIN };
