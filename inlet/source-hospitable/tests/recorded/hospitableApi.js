'use strict';
// Recorded Hospitable Public API (v2) for the tests, written by hand in the
// shape of Hospitable's API documentation (developer.hospitable.com); NOT
// captured from a real account. Every name in it is made up.
//
// Bearer personal access token on public.api.hospitable.com/v2. Lists take
// page and per_page (at most 100) and answer { data, links: { first, last,
// prev, next (null on the last page) }, meta: { current_page, last_page,
// per_page, total } }. Reservations need properties[]; reviews sit under
// /properties/<uuid>/reviews. One 429 on the way.

const ORIGIN = 'https://public.api.hospitable.com';
const TOKEN = 'hospitable_recorded_token';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);
const DAY = 86400000;

const createHospitableApi = () => {
  let calls = 0;
  const props = [1, 2].map((k) => ({ id: `prop-${k}`, name: `Beach house ${k}`, public_name: `Sunny beach house ${k}`, picture: null, property_type: 'house', room_type: 'entire_home', listed: true, currency: 'EUR', timezone: 'Europe/Lisbon', address: { city: 'Lagos', country_code: 'PT' }, capacity: { max: 6, bedrooms: 3, beds: 4, bathrooms: 2 }, calendar_restricted: false, tags: ['coast'], amenities: ['wifi', 'pool'] }));
  const res = { 'prop-1': [], 'prop-2': [] };
  const addRes = (p, k) => res[p].push({ id: `res-${p}-${k}`, code: `HM${k}`, platform: k % 2 ? 'airbnb' : 'direct', platform_id: `${k}`, status: 'accepted', reservation_status: { current: { category: 'accepted', sub_category: null } }, booking_date: iso(T0), arrival_date: iso(T0 + (k + 30) * DAY), departure_date: iso(T0 + (k + 33) * DAY), nights: 3, check_in: iso(T0 + (k + 30) * DAY + 16 * 3600000), check_out: iso(T0 + (k + 33) * DAY + 10 * 3600000), stay_type: 'guest_stay', guests: { total: 4, adult_count: 2, child_count: 2, infant_count: 0, pet_count: k === 0 ? 1 : 0 }, conversation_id: `conv-${k}`, last_message_at: iso(T0) });
  for (let k = 0; k < 110; k += 1) addRes('prop-1', k);
  for (let k = 0; k < 5; k += 1) addRes('prop-2', k);
  const reviews = { 'prop-1': [1, 2, 3].map((k) => ({ id: `rev-${k}`, platform: 'airbnb', public: { rating: 4 + (k % 2), review: 'Lovely stay', response: k === 1 ? 'Thank you!' : null }, private: { feedback: null }, reviewed_at: iso(T0 + k * DAY), responded_at: k === 1 ? iso(T0 + k * DAY + 3600000) : null, can_respond: k !== 1 })), 'prop-2': [] };
  const list = (path, rows, q) => {
    const per = Math.min(Number(q.get('per_page') || 10), 100);
    const n = Number(q.get('page') || 1);
    const last = Math.max(1, Math.ceil(rows.length / per));
    const p = new URLSearchParams(q);
    p.set('page', `${n + 1}`);
    return { json: { data: rows.slice((n - 1) * per, n * per), links: { first: null, last: null, prev: null, next: n < last ? `${ORIGIN}${path}?${p}` : null }, meta: { current_page: n, last_page: last, per_page: per, total: rows.length } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'Unauthenticated.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Attempts.' } };
    if (req.path === '/v2/properties') return list(req.path, props, req.query);
    if (req.path === '/v2/reservations') {
      const p = req.query.get('properties[]');
      if (!res[p]) return { status: 422, json: { message: 'The properties field is required.' } };
      const from = req.query.get('start_date');
      return list(req.path, res[p].filter((r) => !from || r.arrival_date.slice(0, 10) >= from), req.query);
    }
    const m = req.path.match(/^\/v2\/properties\/([^/]+)\/reviews$/);
    if (m && reviews[m[1]]) return list(req.path, reviews[m[1]], req.query);
    return { status: 404, json: { message: 'Not found' } };
  };
  return { token: TOKEN, handler, advance: () => { addRes('prop-2', 5); props[0].name = 'Beach house 1, renamed'; } };
};

module.exports = { createHospitableApi, ORIGIN };
