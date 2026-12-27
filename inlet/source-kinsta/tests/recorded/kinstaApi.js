'use strict';
// Recorded Kinsta API for the tests, written by hand in the shape of Kinsta's
// API reference (api-docs.kinsta.com); NOT captured from a real company.
// Every name and address in it is made up.
//
// Bearer API key; most lists take ?company=<id>. Sites and users come whole
// ({ company: { sites: [...] } }); applications and databases page with limit
// and offset ({ company: { apps: { items } } }). Times in milliseconds.
// Errors are { status, message }; one 429.

const ORIGIN = 'https://api.kinsta.com';
const KEY = 'kinsta_recorded';
const COMPANY = '54fb80af-576c-4fdc-ba4f-b596c83f15a1';
const HOUR = 3600 * 1000;

const createKinstaApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const sites = [1, 2].map((k) => ({ id: `site-${k}`, name: `site${k}`, display_name: `Site ${k}`, status: 'live', site_labels: k === 1 ? [{ id: 'l1', name: 'client' }] : [] }));
  const env = (site, k, name) => ({ id: `${site}-env-${k}`, name, display_name: name === 'live' ? 'Live' : 'Staging', is_premium: false, is_blocked: false, primaryDomain: { id: 'dm', name: `${name === 'live' ? '' : 'staging-'}${site}.example.com`, type: 'live' }, domains: [{ id: 'dm', name: `${site}.example.com`, type: 'live' }], container_info: { id: 'ct', php_engine_version: 'php8.2' }, ssh_connection: { ssh_port: '22', ssh_ip: { external_ip: 'not-read' } } });
  const envs = { 'site-1': [env('site-1', 1, 'live'), env('site-1', 2, 'staging')], 'site-2': [env('site-2', 1, 'live')] };
  const app = (k) => ({ id: `app-${k}`, name: `app${k}`, display_name: `App ${k}`, unique_name: `app${k}-abc`, status: k % 10 === 0 ? 'suspended' : 'deploymentSuccess', created_at: T0 + k * HOUR, updated_at: T0 + k * HOUR });
  const apps = Array.from({ length: 105 }, (_, k) => app(k + 1));
  const dbs = [{ id: 'db-1', name: 'pg1', display_name: 'Postgres', type: 'postgresql', version: '15', status: 'ready', memory_limit: 250, cpu_limit: 250, storage_size: 1000, created_at: T0, updated_at: T0 }];
  const users = [{ user: { id: 'u-1', email: 'owner@example.com', image: 'https://example.com/a.png', full_name: 'Ana Owner' } }];
  const paged = (key, all, req) => {
    const offset = Number(req.query.get('offset') || 0);
    const limit = Number(req.query.get('limit') || 10);
    return { json: { company: { [key]: { items: all.slice(offset, offset + limit) } } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { status: 401, message: 'No or invalid API key provided to the request' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: 429, message: 'Too many requests' } };
    const p = req.path.replace('/v2', '');
    const company = req.query.get('company');
    if (['/sites', '/applications', '/databases'].includes(p) && company !== COMPANY) return { status: 404, json: { status: 404, message: 'Company not found' } };
    if (p === '/sites') return { json: { company: { sites } } };
    if (p === '/applications') return paged('apps', apps, req);
    if (p === '/databases') return paged('databases', dbs, req);
    if (p === `/company/${COMPANY}/users`) return { json: { company: { users } } };
    const m = p.match(/^\/sites\/([^/]+)\/environments$/);
    if (m && envs[m[1]]) return { json: { site: { environments: envs[m[1]] } } };
    return { status: 404, json: { status: 404, message: 'Not found' } };
  };
  const advance = () => { apps[0] = { ...apps[0], status: 'suspended', updated_at: Date.now() }; apps.push(app(106)); };
  return { handler, key: KEY, company: COMPANY, advance };
};

module.exports = { createKinstaApi, ORIGIN };
