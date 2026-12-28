'use strict';
// Recorded Sorry answers for the tests, written by hand in the shape of
// Sorry's API documentation (docs.sorryapp.com); NOT captured from a real
// account. Every name in it is made up.
//
// Bearer personal token. Answers are { response: [...] } paged with page and
// per_page; notices, components and subscribers sit under each page. Errors
// are { error: { message } }; one 429 on the way.

const ORIGIN = 'https://api.sorryapp.com';
const TOKEN = 'sorry_recorded_token';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString();

const createSorryApi = () => {
  let calls = 0;
  const pages = [{ id: 'a1b2c3', name: 'Acme status', subdomain: 'acme', cname: 'status.acme.example', time_zone: 'Europe/Skopje', created_at: iso(T0 - 1000 * H), updated_at: iso(T0 - H) }, { id: 'd4e5f6', name: 'Acme internal', subdomain: 'acme-int', cname: null, time_zone: 'UTC', created_at: iso(T0 - 900 * H), updated_at: iso(T0 - H) }];
  const notices = { a1b2c3: [], d4e5f6: [] };
  for (let k = 1; k <= 130; k += 1) notices.a1b2c3.push({ id: `n${k}`, subject: `Slow logins ${k}`, synopsis: 'We are looking into it', type: k % 5 ? 'unplanned' : 'planned', state: 'resolved', link: null, began_at: iso(T0 - k * H * 6), ended_at: iso(T0 - k * H * 6 + H), begins_at: null, ends_at: null, created_at: iso(T0 - k * H * 6), updated_at: iso(T0 - k * H * 6 + H) });
  notices.d4e5f6.push({ id: 'n900', subject: 'Database upgrade', synopsis: 'Planned', type: 'planned', state: 'scheduled', link: null, began_at: null, ended_at: null, begins_at: iso(T0 + 48 * H), ends_at: iso(T0 + 50 * H), created_at: iso(T0 - H), updated_at: iso(T0 - H) });
  const comps = { a1b2c3: [], d4e5f6: [] };
  for (let k = 1; k <= 6; k += 1) comps.a1b2c3.push({ id: `c${k}`, name: `Part ${k}`, description: null, state: 'operational', parent_id: k > 3 ? 'c1' : null, position: k, created_at: iso(T0 - 500 * H), updated_at: iso(T0 - H) });
  comps.d4e5f6.push({ id: 'c90', name: 'DB', description: 'Main database', state: 'operational', parent_id: null, position: 1, created_at: iso(T0 - 500 * H), updated_at: iso(T0 - H) });
  const subs = { a1b2c3: [], d4e5f6: [] };
  for (let k = 1; k <= 210; k += 1) subs.a1b2c3.push({ id: `s${k}`, email: `watcher${k}@mail.example`, state: 'confirmed', created_at: iso(T0 - k * H), updated_at: iso(T0 - k * H) });
  const page = (rows, q) => {
    const per = Math.min(Number(q.get('per_page') || 25), 100);
    const n = Number(q.get('page') || 1);
    return { json: { response: rows.slice((n - 1) * per, n * per) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { error: { message: 'Invalid API token' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { message: 'Too many requests' } } };
    if (req.path === '/v1/pages') return page(pages, req.query);
    const m = req.path.match(/^\/v1\/pages\/([^/]+)\/(notices|components|subscribers)$/);
    const set = m && { notices, components: comps, subscribers: subs }[m[2]][m[1]];
    if (set) return page(set, req.query);
    return { status: 404, json: { error: { message: 'Not found' } } };
  };
  const advance = () => {
    notices.a1b2c3.unshift({ ...notices.a1b2c3[0], id: 'nnew', subject: 'API errors', state: 'investigating', ended_at: null, began_at: iso(T0 + H) });
    comps.a1b2c3[0].state = 'degraded';
    subs.a1b2c3.push({ id: 'snew', email: 'new@mail.example', state: 'pending', created_at: iso(T0 + H), updated_at: iso(T0 + H) });
  };
  return { key: TOKEN, handler, advance };
};

module.exports = { createSorryApi, ORIGIN };
