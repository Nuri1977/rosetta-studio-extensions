'use strict';
// Recorded SendFox answers for the tests, written by hand in the shape of
// SendFox's API documentation (help.sendfox.com, SendFox API); NOT captured
// from a real account. Every name in it is made up.
//
// Bearer personal access token. Lists are Laravel pages { current_page, data,
// next_page_url, last_page, per_page, total } of 50; contacts take
// unsubscribed=true. Errors are { message }; one 429 on the way.

const ORIGIN = 'https://api.sendfox.com';
const TOKEN = 'sf_recorded_token';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString().replace('.000Z', '.000000Z');

const createSendfoxApi = () => {
  let calls = 0;
  const contacts = [];
  for (let k = 1; k <= 520; k += 1) contacts.push({ id: 1000 + k, email: `fan${k}@mail.example`, first_name: `Fan ${k}`, last_name: null, ip_address: '203.0.113.5', unsubscribed_at: k % 13 ? null : iso(T0 - k * H), bounced_at: null, lists: [{ id: 1, name: 'Main' }], created_at: iso(T0 - k * H * 2), updated_at: iso(T0 - k * H) });
  const lists = [];
  for (let k = 1; k <= 4; k += 1) lists.push({ id: k, name: `List ${k}`, subscribed_contacts_count: k * 40, created_at: iso(T0 - k * H * 24), updated_at: iso(T0 - k * H) });
  const campaigns = [];
  for (let k = 1; k <= 63; k += 1) campaigns.push({ id: 300 + k, title: `Campaign ${k}`, subject: `Hello ${k}`, from_name: 'Fox', from_email: 'fox@mail.example', html: '<p>hi</p>', sent_count: 500, opened_count: 200, clicked_count: 30, scheduled_at: null, sent_at: k > 60 ? null : iso(T0 - k * H * 24), created_at: iso(T0 - k * H * 25), updated_at: iso(T0 - k * H * 24) });
  const page = (rows, req) => {
    const n = Number(req.query.get('page') || 1);
    const per = 50;
    const last = Math.max(1, Math.ceil(rows.length / per));
    const q = new URLSearchParams(req.query);
    q.set('page', String(n + 1));
    return { json: { current_page: n, data: rows.slice((n - 1) * per, n * per), first_page_url: `${ORIGIN}${req.path}?page=1`, next_page_url: n < last ? `${ORIGIN}${req.path}?${q}` : null, last_page: last, per_page: per, total: rows.length } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'Unauthenticated.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Attempts.' } };
    if (req.path === '/me') return { json: { id: 7, name: 'Fox Owner', email: 'owner@mail.example' } };
    if (req.path === '/contacts') return page(req.query.get('unsubscribed') === 'true' ? contacts.filter((c) => c.unsubscribed_at) : contacts, req);
    if (req.path === '/lists') return page(lists, req);
    if (req.path === '/campaigns') return page(campaigns, req);
    return { status: 404, json: { message: 'Not Found' } };
  };
  const advance = () => {
    contacts.push({ ...contacts[1], id: 2000, email: 'new@mail.example' });
    contacts[0].unsubscribed_at = iso(T0 + H);
    campaigns[62].sent_at = iso(T0 + H);
  };
  return { key: TOKEN, handler, advance };
};

module.exports = { createSendfoxApi, ORIGIN };
