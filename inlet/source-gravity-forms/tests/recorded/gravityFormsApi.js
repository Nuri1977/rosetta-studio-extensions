'use strict';
// Recorded Gravity Forms answers for the tests, written by hand in the shape
// of the Gravity Forms REST API v2 documentation (docs.gravityforms.com);
// NOT captured from a real site. Every name in it is made up.
//
// Basic auth with a consumer key and secret. GET /forms answers an object
// keyed by form id; GET /entries answers { total_count, entries } and pages
// with paging[page_size] and paging[current_page]; search is JSON text with
// start_date (day of date_created, kept). Times are UTC as
// "YYYY-MM-DD hh:mm:ss"; flags are "0" or "1". Errors are { code, message };
// one 429 on the way.

const ORIGIN = 'https://www.example.com';
const KEY = 'ck_recorded';
const SECRET = 'cs_recorded';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const wp = (t) => new Date(t).toISOString().slice(0, 19).replace('T', ' ');

const createGravityFormsApi = () => {
  let calls = 0;
  const forms = { 1: { id: '1', title: 'Contact', entries: '180' }, 2: { id: '2', title: 'Quote request', entries: '45' }, 3: { id: '3', title: 'Survey', entries: '0' } };
  const entries = [];
  for (let k = 1; k <= 225; k += 1) entries.push({ id: String(k), form_id: k <= 180 ? '1' : '2', post_id: null, date_created: wp(T0 - (240 - k) * H), date_updated: wp(T0 - (240 - k) * H + 60000), is_starred: k % 10 ? '0' : '1', is_read: '1', ip: '203.0.113.7', source_url: 'https://www.example.com/contact/', user_agent: 'Mozilla/5.0', currency: 'USD', payment_status: null, payment_date: null, payment_amount: null, payment_method: '', transaction_id: null, is_fulfilled: null, created_by: '0', transaction_type: null, status: 'active', 1: `Ana ${k}`, '2': `ana${k}@co.example`, '3.1': 'Yes' });
  const handler = (req) => {
    const want = `Basic ${Buffer.from(`${KEY}:${SECRET}`).toString('base64')}`;
    if (req.headers.authorization !== want) return { status: 401, json: { code: 'gform_rest_authentication_error', message: 'Not authorized to access the REST API.', data: { status: 401 } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 'too_many', message: 'Too many requests' } };
    if (req.path === '/wp-json/gf/v2/forms') return { json: forms };
    if (req.path === '/wp-json/gf/v2/entries') {
      let search = {};
      try { search = JSON.parse(req.query.get('search') || '{}'); } catch (e) { return { status: 400, json: { code: 'bad_search', message: 'search is not JSON' } }; }
      const per = Number(req.query.get('paging[page_size]') || 10);
      const n = Number(req.query.get('paging[current_page]') || 1);
      const kept = entries.filter((e) => !search.start_date || e.date_created.slice(0, 10) >= search.start_date);
      return { json: { total_count: kept.length, entries: kept.slice((n - 1) * per, n * per) } };
    }
    return { status: 404, json: { code: 'rest_no_route', message: 'No route was found matching the URL and request method.' } };
  };
  const advance = () => {
    entries.push({ ...entries[0], id: '999', date_created: wp(T0 + H), date_updated: wp(T0 + H), 1: 'Bo Kim' });
  };
  return { key: KEY, secret: SECRET, handler, advance };
};

module.exports = { createGravityFormsApi, ORIGIN };
