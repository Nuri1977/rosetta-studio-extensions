'use strict';
// Recorded TidyCal API for the tests, written by hand in the shape of
// TidyCal's API reference (tidycal.com/developer/docs); NOT captured from a
// real account. Every name in it is made up.
//
// Bearer token on https://tidycal.com/api. Bookings and booking types answer
// Laravel pages ({ data, current_page, next_page_url, total, ... }); contacts
// and teams answer { data, links: { next }, meta }. Errors are { message };
// one 429 on the way.

const ORIGIN = 'https://tidycal.com';
const TOKEN = 'TIDYTOKEN1';
const DAY = 86400000;
const iso = (t) => new Date(t).toISOString().replace('.000Z', '.000000Z');

const createTidycalApi = () => {
  let calls = 0;
  const T0 = Date.now() - 15 * DAY;
  const contacts = [1, 2].map((id) => ({ id, name: `Guest ${id}`, first_name: 'Guest', last_name: String(id), email: `guest${id}@example.com`, phone_number: null, timezone: 'Europe/Skopje', created_at: iso(T0), updated_at: iso(T0) }));
  const bookings = [];
  const addBooking = (t) => { const id = bookings.length + 1; bookings.push({ id, contact_id: 1 + (id % 2), booking_type_id: 10, starts_at: iso(t + DAY), ends_at: iso(t + DAY + 1800000), cancelled_at: id === 3 ? iso(t) : null, created_at: iso(t), updated_at: iso(t), timezone: 'Europe/Skopje', meeting_url: 'https://meet.example.com/x', meeting_id: `m${id}`, questions: [{ question: 'Topic?', answer: 'Demo' }], contact: contacts[id % 2], seats: 1, coupon_code: null, payment: null, hosts: [] }); };
  for (let k = 0; k < 105; k += 1) addBooking(T0 + k * 3600000);
  const types = [{ id: 10, user_id: 7, title: '30 minute call', description: 'A short call', url_slug: '30min', url: 'https://tidycal.com/pat/30min', duration_minutes: 30, padding_minutes: 0, price: 0, currency_code: 'USD', payment_platform: null, private: false, max_bookings: null, language: 'en', disabled_at: null, created_at: iso(T0), updated_at: iso(T0) }];
  const teams = [{ id: 3, name: 'Sales', created_at: iso(T0), updated_at: iso(T0) }];
  const laravel = (base, l, page, per) => ({ data: l.slice((page - 1) * per, page * per), current_page: page, per_page: per, total: l.length, last_page: Math.ceil(l.length / per) || 1, next_page_url: page * per < l.length ? `${base}?page=${page + 1}` : null, prev_page_url: null });
  const resource = (base, l, page, per) => ({ data: l.slice((page - 1) * per, page * per), links: { first: `${base}?page=1`, next: page * per < l.length ? `${base}?page=${page + 1}` : null }, meta: { current_page: page, per_page: per, total: l.length } });
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'Unauthenticated.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Attempts.' } };
    const page = Number(req.query.get('page') || 1);
    const base = `${ORIGIN}${req.path}`;
    if (req.path === '/api/bookings') {
      const l = req.query.get('cancelled') === 'false' ? bookings.filter((b) => !b.cancelled_at) : bookings;
      return { json: laravel(base, l, page, 100) };
    }
    if (req.path === '/api/booking-types') return { json: laravel(base, types, page, 30) };
    if (req.path === '/api/contacts') return { json: resource(base, contacts, page, 100) };
    if (req.path === '/api/teams') return { json: resource(base, teams, page, 100) };
    return { status: 404, json: { message: 'Not Found' } };
  };
  return { token: TOKEN, handler, advance: () => addBooking(Date.now() - 1000) };
};

module.exports = { createTidycalApi, ORIGIN };
