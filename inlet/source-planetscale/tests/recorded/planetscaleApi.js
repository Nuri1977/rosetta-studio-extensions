'use strict';
// Recorded PlanetScale API v1 for the tests, written by hand in the shape of
// PlanetScale's API documentation (api-docs.planetscale.com); NOT captured
// from a real account. Every name and ID in it is made up.
//
// Authorization: <service token id>:<service token>. Lists are
// { type: 'list', current_page, next_page, data } and take page and
// per_page. Errors are { code, message }.

const ORIGIN = 'https://api.planetscale.com';
const ID = 'st_id';
const TOKEN = 'pscale_tkn_recorded';
const ORG = 'acme';

const createPlanetscaleApi = () => {
  let calls = 0;
  const t = (d) => `2026-10-${String(d).padStart(2, '0')}T08:00:00.000Z`;
  const db = (k) => ({ id: `db${k}`, type: 'database', name: `app-${k}`, kind: k % 3 ? 'mysql' : 'postgresql', state: 'ready', ready: true, plan: 'scaler_pro', sharded: false, default_branch: 'main', region: { slug: 'eu-west', display_name: 'AWS eu-west-1' }, html_url: `https://app.planetscale.com/${ORG}/app-${k}`, created_at: t(1 + (k % 20)), updated_at: t(2 + (k % 20)) });
  const dbs = Array.from({ length: 105 }, (_, k) => db(k + 1));
  const deploys = { 'app-1': [1] };
  const list = (all, req) => {
    const per = Number(req.query.get('per_page') || 25);
    const p = Number(req.query.get('page') || 1);
    const data = all.slice((p - 1) * per, p * per);
    return { json: { type: 'list', current_page: p, next_page: p * per < all.length ? p + 1 : null, prev_page: p > 1 ? p - 1 : null, data } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `${ID}:${TOKEN}`) return { status: 401, json: { code: 'unauthorized', message: 'The access token is invalid' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 'rate_limited', message: 'Too many requests' } };
    const base = `/v1/organizations/${ORG}`;
    if (req.path === base) return { json: { id: 'org1', type: 'organization', name: ORG, plan: 'scaler_pro', billing_email: 'billing@example.com', sso: false, valid_billing_info: true, database_count: dbs.length, created_at: t(1), updated_at: t(9) } };
    if (req.path === '/v1/organizations') return list([{ id: 'org1', name: ORG, plan: 'scaler_pro', billing_email: 'billing@example.com', sso: false, valid_billing_info: true, database_count: dbs.length, created_at: t(1), updated_at: t(9) }], req);
    if (req.path === `${base}/databases`) return list(dbs, req);
    const m = req.path.slice(base.length).match(/^\/databases\/([\w-]+)\/(branches|deploy-requests)(?:\/([\w-]+)\/backups)?$/);
    if (m && m[2] === 'branches' && m[3]) return list([{ id: `bk-${m[1]}-${m[3]}`, name: `${m[3]} backup`, state: 'success', size: 52428800, required: true, estimated_storage_cost: 0.01, started_at: t(5), completed_at: t(5), expires_at: t(25), created_at: t(5), updated_at: t(5) }], req);
    if (m && m[2] === 'branches') {
      const b = [{ id: `br-${m[1]}`, name: 'main', parent_branch: null, production: true, ready: true, state: 'ready', safe_migrations: true, cluster_rate_name: 'PS_10', region: { slug: 'eu-west' }, created_at: t(1), updated_at: t(3) }];
      if (m[1] === 'app-1') b.push({ id: 'br-dev', name: 'dev', parent_branch: 'main', production: false, ready: true, state: 'ready', safe_migrations: false, cluster_rate_name: 'PS_DEV', region: { slug: 'eu-west' }, created_at: t(4), updated_at: t(4) });
      return list(b, req);
    }
    if (m && m[2] === 'deploy-requests') return list((deploys[m[1]] || []).map((n) => ({ id: `dr-${m[1]}-${n}`, number: n, branch: 'dev', into_branch: 'main', state: n === 1 ? 'closed' : 'open', deployment_state: n === 1 ? 'complete' : 'ready', approved: n === 1, notes: 'Add index', actor: { id: 'u1', display_name: 'Dana Lee' }, created_at: t(6), updated_at: t(7), closed_at: n === 1 ? t(7) : null })), req);
    return { status: 404, json: { code: 'not_found', message: 'Not Found' } };
  };
  const advance = () => { dbs.push(db(106)); deploys['app-1'].push(2); };
  return { handler, id: ID, token: TOKEN, org: ORG, advance };
};

module.exports = { createPlanetscaleApi, ORIGIN };
