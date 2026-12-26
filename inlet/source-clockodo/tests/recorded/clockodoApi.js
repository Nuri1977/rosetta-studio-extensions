'use strict';
// Recorded Clockodo API for the tests, written by hand in the shape of
// Clockodo's API documentation (www.clockodo.com/en/api); NOT captured from a
// real company. Every name and number in it is made up.
//
// Email and API key (X-ClockodoApiUser and X-ClockodoApiKey headers, plus
// X-Clockodo-External-Application) on https://my.clockodo.com/api. Customers,
// projects and entries take page and answer { paging: { items_per_page,
// current_page, count_pages, count_items }, <list> }; entries need time_since
// and time_until (ISO, UTC). Services and users are one answer. Errors are
// { error: { message } }; one 429. Entry times are set relative to now.

const ORIGIN = 'https://my.clockodo.com';
const EMAIL = 'pat@example.com';
const KEY = 'recordedclockodokey';
const DAY = 86400000;
const iso = (ms) => new Date(ms).toISOString().replace(/\.\d{3}Z$/, 'Z');

const createClockodoApi = () => {
  let calls = 0;
  const now = Date.now();
  const entries = [];
  const add = (k, ago) => { const s = Math.floor((now - ago) / 1000) * 1000; entries.push({ id: 90000 + k, type: 1, customers_id: 1, projects_id: 11, users_id: 101, services_id: 21, billable: 1, text: `Work ${k}`, time_since: iso(s), time_until: iso(s + 3600000), duration: 3600, hourly_rate: 95, lumpsum: null, time_insert: iso(s + 3600000), time_last_change: iso(s + 3600000) }); };
  for (let k = 0; k < 214; k += 1) add(k, 200 * DAY + k * 60000);
  add(214, 2 * DAY);
  const paged = (list, name, req, size) => {
    const p = Number(req.query.get('page') || 1);
    const pages = Math.max(1, Math.ceil(list.length / size));
    return { json: { paging: { items_per_page: size, current_page: p, count_pages: pages, count_items: list.length }, [name]: list.slice((p - 1) * size, p * size) } };
  };
  const handler = (req) => {
    if (req.headers['x-clockodoapiuser'] !== EMAIL || req.headers['x-clockodoapikey'] !== KEY) return { status: 401, json: { error: { message: 'Authentication failed' } } };
    if (!req.headers['x-clockodo-external-application']) return { status: 400, json: { error: { message: 'Missing X-Clockodo-External-Application' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { message: 'Too many requests' } } };
    if (req.path === '/api/v2/customers') return paged([{ id: 1, name: 'Acme', number: 'K-1', active: true, billable_default: true, note: '', color: 3355443 }, { id: 2, name: 'Old Co', number: null, active: false, billable_default: false, note: null, color: 0 }], 'customers', req, 50);
    if (req.path === '/api/v2/projects') return paged([{ id: 11, customers_id: 1, name: 'Website', number: 'P-1', active: true, billable_default: true, note: '', budget_money: 5000, budget_is_hours: false, budget_is_not_strict: false, completed: false, completed_at: null }], 'projects', req, 50);
    if (req.path === '/api/v2/services') return { json: { services: [{ id: 21, name: 'Development', number: 'S-1', active: true, note: '' }] } };
    if (req.path === '/api/v2/users') return { json: { users: [{ id: 101, name: 'Pat Lee', number: '1', email: EMAIL, role: 'owner', active: true, teams_id: null, language: 'en', timezone: 'Europe/Berlin' }] } };
    if (req.path === '/api/v2/entries') {
      const since = req.query.get('time_since');
      const until = req.query.get('time_until');
      if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(since || '') || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(until || '')) return { status: 400, json: { error: { message: 'time_since and time_until are required (Y-m-dTH:i:sZ)' } } };
      return paged(entries.filter((e) => e.time_since >= since && e.time_since < until), 'entries', req, 100);
    }
    return { status: 404, json: { error: { message: 'Not found' } } };
  };
  return { email: EMAIL, key: KEY, handler, advance: () => add(215, DAY) };
};

module.exports = { createClockodoApi, ORIGIN };
