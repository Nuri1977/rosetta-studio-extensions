'use strict';
// Recorded Sendlane answers for the tests, written by hand in the shape of
// Sendlane's v2 API documentation (api.sendlane.com/v2/docs); NOT captured
// from a real account. Every name in it is made up.
//
// Bearer API token. Lists are { data, links: { next }, meta } paged with
// page and per_page. Errors are { message }; one 429 on the way.

const ORIGIN = 'https://api.sendlane.com';
const TOKEN = 'sl_recorded_token';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString();

const createSendlaneApi = () => {
  let calls = 0;
  const contacts = [];
  for (let k = 1; k <= 365; k += 1) contacts.push({ id: 80000 + k, email: `buyer${k}@mail.example`, first_name: `Buyer ${k}`, last_name: 'Lane', phone: k % 3 ? null : `+1555000${k}`, email_consent: k % 17 !== 0, sms_consent: k % 3 === 0, tags: [{ id: 1, name: 'VIP' }], lists: [{ id: 11 }], custom_fields: [], created_at: iso(T0 - k * H * 3), updated_at: iso(T0 - k * H) });
  const lists = [];
  for (let k = 1; k <= 9; k += 1) lists.push({ id: 10 + k, name: `List ${k}`, description: null, sender_id: 1, contact_count: k * 30, created_at: iso(T0 - k * H * 48), updated_at: iso(T0 - k * H) });
  const tags = [];
  for (let k = 1; k <= 22; k += 1) tags.push({ id: k, name: `tag-${k}`, created_at: iso(T0 - k * H * 48), updated_at: iso(T0 - k * H) });
  const fields = ['Birthday', 'Shoe size', 'City'].map((name, k) => ({ id: k + 1, name, tag: `%${name.toLowerCase().replace(' ', '_')}%`, created_at: iso(T0 - H * 1000), updated_at: iso(T0 - H) }));
  const page = (rows, req) => {
    const n = Number(req.query.get('page') || 1);
    const per = Math.min(Number(req.query.get('per_page') || 25), 100);
    const last = Math.max(1, Math.ceil(rows.length / per));
    const at = (p) => `${ORIGIN}${req.path}?page=${p}&per_page=${per}`;
    return { json: { data: rows.slice((n - 1) * per, n * per), links: { first: at(1), last: at(last), prev: n > 1 ? at(n - 1) : null, next: n < last ? at(n + 1) : null }, meta: { current_page: n, last_page: last, per_page: per, total: rows.length } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'Unauthenticated.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Attempts.' } };
    const rows = { '/v2/contacts': contacts, '/v2/lists': lists, '/v2/tags': tags, '/v2/custom-fields': fields }[req.path];
    if (rows) return page(rows, req);
    return { status: 404, json: { message: 'Not Found' } };
  };
  const advance = () => {
    contacts.unshift({ ...contacts[0], id: 90000, email: 'new@mail.example' });
    contacts[1].email_consent = false;
    tags.push({ id: 23, name: 'tag-23', created_at: iso(T0 + H), updated_at: iso(T0 + H) });
  };
  return { key: TOKEN, handler, advance };
};

module.exports = { createSendlaneApi, ORIGIN };
