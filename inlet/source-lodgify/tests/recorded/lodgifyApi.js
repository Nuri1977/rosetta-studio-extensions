'use strict';
// Recorded Lodgify API for the tests, written by hand in the shape of Lodgify's
// public API v2 documentation (docs.lodgify.com); NOT captured from a real
// account. Every name in it is made up.
//
// X-ApiKey header on https://api.lodgify.com. Lists answer { count, items }
// with page and size (50 at most); bookings take updatedSince. One 429.

const ORIGIN = 'https://api.lodgify.com';
const KEY = 'lodgify_recorded_key';
const DAY = 86400000;
const iso = (t) => new Date(t).toISOString().slice(0, 19);

const createLodgifyApi = () => {
  let calls = 0;
  const T0 = Date.now() - 100 * DAY;
  const properties = [];
  for (let k = 1; k <= 53; k += 1) properties.push({ id: 1000 + k, name: `Villa ${k}`, description: 'Sea view', latitude: 41.1, longitude: 20.8, address: `Street ${k}`, zip: '6000', city: 'Ohrid', country: 'MK', image_url: null, has_addons: k === 1, rating: 4.5, price_unit_in_days: 1, min_price: 60, max_price: 120, currency_code: 'EUR', is_active: k !== 53, created_at: iso(T0), updated_at: iso(T0 + k * 3600000) });
  const rooms = { 1001: [{ id: 501, name: 'Whole villa', image_url: null, max_people: 6 }], 1002: [{ id: 502, name: 'Upper floor', image_url: null, max_people: 4 }, { id: 503, name: 'Lower floor', image_url: null, max_people: 2 }] };
  const bookings = [];
  const addBooking = (k, t) => bookings.push({ id: 9000 + k, arrival: iso(t + 10 * DAY).slice(0, 10), departure: iso(t + 13 * DAY).slice(0, 10), property_id: 1001 + (k % 3), status: k % 5 ? 'Booked' : 'Declined', source: 'Manual', source_text: 'Direct', is_deleted: false, language: 'en', guest: { id: `g${k}`, name: `Guest ${k}`, email: `guest${k}@example.com`, phone: null, country_code: 'DE' }, rooms: [{ room_type_id: 501, people: 2 }], currency_code: 'EUR', total_amount: 300 + k, amount_paid: 100, amount_due: 200 + k, created_at: iso(t), updated_at: iso(t), canceled_at: null });
  for (let k = 1; k <= 60; k += 1) addBooking(k, T0 + k * DAY);
  const page = (rows, q) => {
    const size = Math.min(Number(q.get('size') || 50), 50);
    const p = Number(q.get('page') || 1);
    return { json: { count: q.get('includeCount') === 'true' ? rows.length : null, items: rows.slice((p - 1) * size, p * size) } };
  };
  const handler = (req) => {
    if (req.headers['x-apikey'] !== KEY) return { status: 401, json: { code: 401, message: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    if (req.path === '/v2/properties') return page(properties, req.query);
    const m = req.path.match(/^\/v2\/properties\/(\d+)\/rooms$/);
    if (m) return { json: rooms[m[1]] || [] };
    if (req.path === '/v2/reservations/bookings') {
      const since = req.query.get('updatedSince');
      return page(bookings.filter((b) => !since || b.updated_at >= since.slice(0, 19)), req.query);
    }
    return { status: 404, json: { message: 'Not found' } };
  };
  return { key: KEY, handler, day: (t) => iso(t).slice(0, 10), advance: () => { bookings[0].status = 'Declined'; bookings[0].updated_at = iso(Date.now() - DAY); addBooking(61, Date.now() - DAY / 2); } };
};

module.exports = { createLodgifyApi, ORIGIN };
