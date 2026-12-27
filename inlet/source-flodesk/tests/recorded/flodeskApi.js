'use strict';
// Recorded Flodesk API for the tests, written by hand in the shape of the
// Flodesk API v1 documentation (developers.flodesk.com); NOT captured from a
// real account. Every name in it is made up.
//
// An API key as the basic auth user name (empty password) on
// api.flodesk.com/v1. /subscribers, /segments and /webhooks take page and
// per_page (at most 100) and answer { meta: { page, per_page, total_items,
// total_pages }, data }. A refused key answers 401 { code, message }.

const ORIGIN = 'https://api.flodesk.com';
const KEY = 'fd-recorded-key';

const createFlodeskApi = () => {
  let calls = 0;
  const subs = [];
  const add = (k) => subs.push({ id: `s${k}`, email: `reader${k}@example.com`, status: k % 12 ? 'active' : 'unsubscribed', source: k % 2 ? 'form' : 'import', first_name: `Reader${k}`, last_name: null, segments: k % 3 ? [{ id: 'g1', name: 'Newsletter' }] : [], custom_fields: { city: 'Austin' }, optin_ip: '203.0.113.9', optin_timestamp: '2026-05-01T10:00:00.000Z', created_at: `2026-05-01T10:${String(k % 60).padStart(2, '0')}:00.000Z` });
  for (let k = 0; k < 340; k += 1) add(k);
  const segs = [{ id: 'g1', name: 'Newsletter', segment_type: 'manual', color: '#cccccc', total_active_subscribers: 210, created_at: '2026-01-02T09:00:00.000Z' }, { id: 'g2', name: 'Buyers', segment_type: 'manual', color: '#aaaaaa', total_active_subscribers: 0, created_at: '2026-02-02T09:00:00.000Z' }];
  const hooks = [{ id: 'w1', post_url: 'https://hooks.example.com/fd', events: ['subscriber.created'], created_at: '2026-03-01T00:00:00.000Z' }];
  const page = (all, req) => {
    const p = Number(req.query.get('page') || 1); const per = Math.min(Number(req.query.get('per_page') || 20), 100);
    return { json: { meta: { page: p, per_page: per, total_items: all.length, total_pages: Math.max(1, Math.ceil(all.length / per)) }, data: all.slice((p - 1) * per, p * per) } };
  };
  const auth = `Basic ${Buffer.from(`${KEY}:`).toString('base64')}`;
  const handler = (req) => {
    if (req.headers.authorization !== auth) return { status: 401, json: { code: 'unauthorized', message: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 'rate_limited', message: 'Too many requests' } };
    const all = { '/v1/subscribers': subs, '/v1/segments': segs, '/v1/webhooks': hooks }[req.path];
    return all ? page(all, req) : { status: 404, json: { code: 'not_found', message: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => { add(340); subs[0].status = 'bounced'; } };
};

module.exports = { createFlodeskApi, ORIGIN };
