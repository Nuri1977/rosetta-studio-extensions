'use strict';
// Recorded OwnerRez API (v2) for the tests, written by hand in the shape of
// OwnerRez's API documentation (api.ownerrez.com/help/v2); NOT captured from
// a real account. Every name in it is made up.
//
// HTTP basic auth (account email, personal access token) on
// api.ownerrez.com/v2. Lists take limit and offset and answer { items,
// count, limit, offset, next_page_url (a path from the site root, null on
// the last page) }. Bookings take since_utc, guests created_since_utc.
// One 429 on the way.

const ORIGIN = 'https://api.ownerrez.com';
const EMAIL = 'host@cabins.example';
const TOKEN = 'pt_recorded_token';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;

const createOwnerrezApi = () => {
  let calls = 0;
  const data = { bookings: [], guests: [],
    properties: [1, 2, 3].map((k) => ({ id: k, name: `Cabin ${k}`, external_name: `Lakeside Cabin ${k}`, internal_code: `C${k}`, key: `key${k}`, active: k < 3, bedrooms: 2, bathrooms: 1.5, max_guests: 6, max_adults: 4, check_in: '16:00', check_out: '10:00', public_url: null, address: { street1: '1 Lake Rd', city: 'Tahoe', state: 'CA', country: 'US', postal_code: '96150' } })),
  };
  for (let k = 0; k < 140; k += 1) data.guests.push({ id: 700 + k, first_name: 'Jo', last_name: `Smith ${k}`, email_addresses: [{ address: `jo${k}@smith.example`, is_default: true }], phones: [], addresses: [], notes: null, created_utc: iso(T0 + k * H), updated_utc: iso(T0 + k * H) });
  const addBooking = (k, t = T0 + k * H) => data.bookings.push({ id: 9000 + k, property_id: (k % 3) + 1, guest_id: 700 + (k % 140), status: k % 7 ? 'active' : 'canceled', type: 'booking', is_block: false, title: null, arrival: '2026-03-01', departure: '2026-03-04', check_in: '16:00', check_out: '10:00', adults: 2, children: 1, infants: 0, pets: 0, total_amount: 750.5, total_paid: 375.25, total_owed: 375.25, currency_code: 'USD', listing_site: 'Direct', platform_reservation_number: null, booked_utc: iso(T0), canceled_utc: k % 7 ? null : iso(T0 + H), updated_utc: iso(t) });
  for (let k = 0; k < 120; k += 1) addBooking(k);
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${EMAIL}:${TOKEN}`).toString('base64')}`) return { status: 401, json: { messages: ['Invalid credentials'] } };
    if (!req.headers['user-agent']) return { status: 400, json: { messages: ['A User-Agent header is required'] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { messages: ['Too many requests'] } };
    const name = req.path.replace('/v2/', '');
    let rows = data[name];
    if (!rows) return { status: 404, json: { messages: ['Not found'] } };
    const since = req.query.get('since_utc');
    if (name === 'bookings' && since) rows = rows.filter((r) => r.updated_utc >= since);
    const cs = req.query.get('created_since_utc');
    if (name === 'guests' && cs) rows = rows.filter((r) => r.created_utc >= cs);
    const limit = Math.min(Number(req.query.get('limit') || 100), 100);
    const offset = Number(req.query.get('offset') || 0);
    const p = new URLSearchParams(req.query);
    p.set('offset', `${offset + limit}`);
    return { json: { items: rows.slice(offset, offset + limit), count: rows.length, limit, offset, next_page_url: offset + limit < rows.length ? `/v2/${name}?${p}` : null } };
  };
  return { email: EMAIL, token: TOKEN, handler, advance: () => { addBooking(120, Date.UTC(2026, 1, 1)); data.bookings[0].status = 'canceled'; data.bookings[0].updated_utc = iso(Date.UTC(2026, 1, 1)); } };
};

module.exports = { createOwnerrezApi, ORIGIN };
