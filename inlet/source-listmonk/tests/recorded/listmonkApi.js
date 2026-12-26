'use strict';
// Recorded listmonk REST API for the tests, written by hand in the shape of
// listmonk's API reference (listmonk.app/docs/apis); NOT captured from a real
// server. Every name in it is made up.
//
// Authorization: token <api user>:<token> on <server>/api. Lists answer
// { data: { results, total, per_page, page } } and take page and per_page;
// subscribers also take query (an SQL expression), order_by and order.
// Templates answer { data: [...] }. Errors are { message }; one 429.

const ORIGIN = 'https://lists.example.com';
const USER = 'warehouse';
const KEY = 'listmonk_recorded_token';
const HOUR = 3600000;
const iso = (t) => new Date(t).toISOString();

const createListmonkApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * 24 * HOUR;
  const subscribers = [];
  const addSubscriber = (k) => subscribers.push({ id: k + 1, uuid: `u-${k}`, email: `reader${k}@example.com`, name: `Reader ${k}`, status: k % 9 ? 'enabled' : 'blocklisted', attribs: k % 3 ? {} : { city: 'Skopje' }, lists: [{ id: 1, name: 'Weekly', subscription_status: 'confirmed' }], created_at: iso(T0 + k * 2 * HOUR), updated_at: iso(T0 + k * 2 * HOUR) });
  for (let k = 0; k < 240; k += 1) addSubscriber(k);
  const lists = [{ id: 1, uuid: 'l-1', name: 'Weekly', type: 'public', optin: 'double', tags: ['news'], subscriber_count: 240, created_at: iso(T0), updated_at: iso(T0) }];
  const campaigns = [{ id: 9, uuid: 'c-9', name: 'Launch', subject: 'We launched', from_email: 'Acme <news@acme.example>', status: 'finished', type: 'regular', tags: [], lists: [{ id: 1, name: 'Weekly' }], sent: 230, to_send: 230, views: 120, clicks: 40, bounces: 2, send_at: null, started_at: iso(T0), created_at: iso(T0), updated_at: iso(T0) }];
  const templates = [{ id: 1, name: 'Default', type: 'campaign', is_default: true, created_at: iso(T0), updated_at: iso(T0) }];
  const page = (rows, q) => {
    let list = rows;
    const query = q.get('query');
    if (query) {
      const m = query.match(/^subscribers\.updated_at >= '([^']+)'$/);
      if (!m) return { status: 400, json: { message: `bad query: ${query}` } };
      list = rows.filter((r) => r.updated_at >= m[1]);
    }
    const per = Number(q.get('per_page') || 20);
    const p = Number(q.get('page') || 1);
    return { json: { data: { results: list.slice((p - 1) * per, p * per), query: '', search: '', total: list.length, per_page: per, page: p } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `token ${USER}:${KEY}`) return { status: 403, json: { message: 'Invalid API credentials' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    if (req.path === '/api/subscribers') return page(subscribers, req.query);
    if (req.path === '/api/lists') return page(lists, req.query);
    if (req.path === '/api/campaigns') return page(campaigns, req.query);
    if (req.path === '/api/templates') return { json: { data: templates } };
    return { status: 404, json: { message: 'Unknown endpoint' } };
  };
  return { user: USER, key: KEY, handler, advance: () => addSubscriber(240) };
};

module.exports = { createListmonkApi, ORIGIN };
