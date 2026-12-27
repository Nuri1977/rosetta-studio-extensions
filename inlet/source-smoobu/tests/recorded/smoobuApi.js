'use strict';
// Recorded Smoobu API for the tests, written by hand in the shape of Smoobu's
// API documentation (docs.smoobu.com); NOT captured from a real account. Every
// name in it is made up.
//
// Api-Key header on https://login.smoobu.com. Reservations answer
// { page_count, page_size, total_items, page, bookings } and take modifiedFrom
// (a day). Errors are problem JSON { status, title, detail }. One 429.

const ORIGIN = 'https://login.smoobu.com';
const KEY = 'smoobu_recorded_key';
const DAY = 86400000;
const stamp = (t) => new Date(t).toISOString().slice(0, 19).replace('T', ' ');

const createSmoobuApi = () => {
  let calls = 0;
  const T0 = Date.now() - 200 * DAY;
  const apartments = [{ id: 11, name: 'Lake flat' }, { id: 12, name: 'Old town studio' }];
  const details = { 11: { location: { street: 'Kej 1', zip: '6000', city: 'Ohrid', country: 'Macedonia', latitude: '41.11', longitude: '20.80' }, timeZone: 'Europe/Skopje', rooms: { maxOccupancy: 4, bedrooms: 2, bathrooms: 1, doubleBeds: 1, singleBeds: 2, sofaBeds: null, couches: null, childBeds: null, queenSizeBeds: null, kingSizeBeds: null }, equipments: ['Wifi'], currency: 'EUR', price: { minimal: '50.00', maximal: '90.00' }, type: { id: 2, name: 'Apartment' } } };
  const bookings = [];
  const add = (k, t) => bookings.push({ id: 500 + k, 'reference-id': `R${k}`, type: k % 7 ? 'reservation' : 'cancellation', arrival: stamp(t + 5 * DAY).slice(0, 10), departure: stamp(t + 8 * DAY).slice(0, 10), 'created-at': stamp(t), modifiedAt: stamp(t), apartment: { id: k % 2 ? 11 : 12, name: k % 2 ? 'Lake flat' : 'Old town studio' }, channel: { id: 70, name: 'Direct booking' }, 'guest-name': `Guest ${k}`, email: `g${k}@example.com`, phone: null, adults: 2, children: 0, 'check-in': '14:00', 'check-out': '10:00', notice: '', price: 240 + k, 'price-paid': 'Yes', prepayment: 0, 'prepayment-paid': 'No', deposit: 0, 'deposit-paid': 'No', language: 'en', 'guest-app-url': null, 'is-blocked-booking': false, guestId: 900 + k });
  for (let k = 1; k <= 130; k += 1) add(k, T0 + k * DAY);
  const handler = (req) => {
    if (req.headers['api-key'] !== KEY) return { status: 401, json: { status: 401, title: 'Unauthorized', detail: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: 429, title: 'Too Many Requests', detail: 'Rate limit' } };
    if (req.path === '/api/me') return { json: { id: 1, firstName: 'Test', lastName: 'Host', email: 'host@example.com' } };
    if (req.path === '/api/apartments') return { json: { apartments } };
    const m = req.path.match(/^\/api\/apartments\/(\d+)$/);
    if (m) return details[m[1]] ? { json: details[m[1]] } : { json: { location: {}, rooms: {}, price: {}, type: {}, equipments: [], currency: 'EUR', timeZone: 'Europe/Skopje' } };
    if (req.path === '/api/reservations') {
      const from = req.query.get('modifiedFrom') || '';
      const rows = bookings.filter((b) => b.modifiedAt.slice(0, 10) >= from);
      const size = Math.min(Number(req.query.get('pageSize') || 25), 100);
      const page = Number(req.query.get('page') || 1);
      return { json: { page_count: Math.max(1, Math.ceil(rows.length / size)), page_size: size, total_items: rows.length, page, bookings: rows.slice((page - 1) * size, page * size) } };
    }
    return { status: 404, json: { status: 404, title: 'Not Found', detail: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => { bookings[0]['guest-name'] = 'Guest One'; bookings[0].modifiedAt = stamp(Date.now() - 1000); add(131, Date.now() - 2000); } };
};

module.exports = { createSmoobuApi, ORIGIN };
