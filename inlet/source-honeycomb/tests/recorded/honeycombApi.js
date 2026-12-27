'use strict';
// Recorded Honeycomb API v1 for the tests, written by hand in the shape of
// Honeycomb's API documentation (api-docs.honeycomb.io); NOT captured from a
// real account. Every name in it is made up.
//
// X-Honeycomb-Team: <key>. Lists are plain arrays, not paged. Errors are
// { error }.

const ORIGIN = 'https://api.honeycomb.io';
const KEY = 'hcaik_recorded';

const createHoneycombApi = () => {
  let calls = 0;
  const t = (d) => `2026-10-${String(d).padStart(2, '0')}T08:00:00Z`;
  const ds = ['api-gateway', 'checkout', 'workers'];
  const col = (d, k, key) => ({ id: `${d}-c${k}`, key_name: key, type: k === 2 ? 'float' : 'string', description: '', hidden: false, last_written: t(20), created_at: t(1), updated_at: t(2) });
  const columns = Object.fromEntries(ds.map((d) => [d, [col(d, 1, 'service.name'), col(d, 2, 'duration_ms'), col(d, 3, 'http.route')]]));
  const mk = (id, msg, s) => ({ id, type: 'deploy', message: msg, url: '', color: '', start_time: s, end_time: null, created_at: t(10), updated_at: t(10) });
  const markers = { 'api-gateway': [mk('mk1', 'v1.2.0', 1790000000), mk('mk2', 'v1.3.0', 1790500000)], checkout: [mk('mk3', 'v9', 1790100000)], workers: [] };
  const handler = (req) => {
    if (req.headers['x-honeycomb-team'] !== KEY) return { status: 401, json: { error: 'unknown API key - check your credentials' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'rate limit exceeded' } };
    if (req.path === '/1/auth') return { json: { id: 'k1', type: 'configuration', environment: { name: 'Production', slug: 'production' }, team: { name: 'Acme', slug: 'acme' } } };
    if (req.path === '/1/datasets') return { json: ds.map((d, k) => ({ name: d, slug: d, description: '', expand_json_depth: 0, regular_columns_count: columns[d].length, last_written_at: t(20 + k), created_at: t(1) })) };
    if (req.path === '/1/boards') return { json: [{ id: 'b1', name: 'Latency', description: 'p99 by route', type: 'flexible', column_layout: 'multi', panels: [{ type: 'query', query_panel: { query_id: 'q1' } }], links: { board_url: 'https://ui.honeycomb.io/acme/board/b1' } }, { id: 'b2', name: 'Errors', description: '', type: 'flexible', column_layout: 'single', panels: [], links: {} }] };
    const m = req.path.match(/^\/1\/(columns|triggers|markers)\/([\w-]+)$/);
    if (!m || !ds.includes(m[2])) return { status: 404, json: { error: 'Dataset not found' } };
    if (m[1] === 'columns') return { json: columns[m[2]] };
    if (m[1] === 'markers') return { json: markers[m[2]] };
    return { json: m[2] === 'api-gateway' ? [{ id: 'tr1', name: 'High p99', description: '', disabled: false, triggered: true, alert_type: 'on_change', frequency: 900, threshold: { op: '>', value: 1500 }, recipients: [{ type: 'email', target: 'ops@example.com' }], created_at: t(3), updated_at: t(4) }, { id: 'tr2', name: 'Errors', description: '', disabled: true, triggered: false, alert_type: 'on_true', frequency: 300, threshold: { op: '>=', value: 10 }, recipients: [], created_at: t(3), updated_at: t(3) }] : [] };
  };
  const advance = () => { markers['api-gateway'].push(mk('mk4', 'v1.4.0', 1791000000)); columns.checkout.push(col('checkout', 4, 'cart.size')); };
  return { handler, key: KEY, advance };
};

module.exports = { createHoneycombApi, ORIGIN };
