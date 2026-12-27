'use strict';
// Recorded Breeze ChMS API for the tests, written by hand in the shape of
// Breeze's API documentation (app.breezechms.com/api); NOT captured from a
// real database. Every name in it is made up.
//
// Api-Key header on <subdomain>.breezechms.com/api. People take details,
// limit and offset; events and giving/list take start and end; every
// answer is a bare JSON list. One 429 on the way.

const ORIGIN = 'https://grace.breezechms.com';
const KEY = 'breeze_recorded_key';
const T0 = Date.UTC(2026, 0, 1);
const DAY = 86400000;
const ymd = (t) => new Date(t).toISOString().slice(0, 10);
const dt = (t) => new Date(t).toISOString().slice(0, 19).replace('T', ' ');

const createBreezeApi = () => {
  let calls = 0;
  const people = [];
  const addPerson = (k) => people.push({ id: `${1000 + k}`, first_name: 'Ruth', force_first_name: 'Ruth', last_name: `Miller ${k}`, thumb_path: '', path: `img/profiles/${k}.jpg`, details: { birthdate: '1970-01-01', email: `ruth${k}@grace.example` } });
  for (let k = 0; k < 520; k += 1) addPerson(k);
  const tags = [1, 2].map((k) => ({ id: `${k}`, name: `Tag ${k}`, created_on: dt(T0), folder_id: '0' }));
  const events = [0, 10, 40, 100].map((d, k) => ({ id: `${300 + k}`, oid: '1', event_id: `${50 + k}`, name: k ? `Service ${k}` : 'New year service', category_id: '0', settings_id: '7', start_datetime: dt(T0 + d * DAY + 10 * 3600000), end_datetime: dt(T0 + d * DAY + 11 * 3600000), created_on: dt(T0) }));
  const funds = [{ id: '1', name: 'General', tax_deductible: '1', is_default: '1', created_on: dt(T0) }];
  const gifts = [];
  for (let k = 0; k < 6; k += 1) gifts.push({ id: `${k}`, payment_id: `${900 + k}`, person_id: `${1000 + k}`, first_name: 'Ruth', last_name: `Miller ${k}`, date: dt(T0 + k * 20 * DAY), amount: '25.00', method: 'Check', check_number: `${k}`, batch_number: '1', batch_name: 'January', note: '', funds: [{ id: '1', name: 'General', amount: '25.00' }], created_on: dt(T0 + k * 20 * DAY) });
  const inRange = (rows, field, q) => rows.filter((r) => r[field].slice(0, 10) >= q.get('start') && r[field].slice(0, 10) < q.get('end'));
  const handler = (req) => {
    if (req.headers['api-key'] !== KEY) return { status: 401, json: { error: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    const q = req.query;
    if (req.path === '/api/people') { const off = Number(q.get('offset') || 0); return { json: people.slice(off, off + Number(q.get('limit') || 500)) }; }
    if (req.path === '/api/tags/list_tags') return { json: tags };
    if (req.path === '/api/funds/list') return { json: funds };
    if (req.path === '/api/events') return { json: inRange(events, 'start_datetime', q) };
    if (req.path === '/api/giving/list') return { json: inRange(gifts, 'date', q) };
    return { status: 404, json: { error: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => { addPerson(520); tags[0].name = 'Tag 1, renamed'; } };
};

module.exports = { createBreezeApi, ORIGIN, ymd };
