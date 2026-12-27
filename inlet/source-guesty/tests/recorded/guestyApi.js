'use strict';
// Recorded Guesty Open API for the tests, written by hand in the shape of
// Guesty's Open API documentation (open-api-docs.guesty.com); NOT captured
// from a real account. Every name in it is made up.
//
// A token from POST /oauth2/token (client credentials, scope open-api), then
// bearer on https://open-api.guesty.com/v1. Lists answer
// { results, count, limit, skip }; reservations take fields, sort and a JSON
// filters list. One 429.

const ORIGIN = 'https://open-api.guesty.com';
const ID = 'guesty_recorded_id';
const SECRET = 'guesty_recorded_secret';
const TOKEN = 'guesty_recorded_access';
const DAY = 86400000;
const iso = (t) => new Date(t).toISOString();

const createGuestyApi = () => {
  let calls = 0;
  let tokens = 0;
  const T0 = Date.now() - 150 * DAY;
  const oid = (n) => n.toString(16).padStart(24, '0');
  const listings = [];
  for (let k = 1; k <= 104; k += 1) listings.push({ _id: oid(k), title: `Loft ${k}`, nickname: `L${k}`, type: 'SINGLE', active: k !== 104, isListed: true, accommodates: 4, bedrooms: 2, bathrooms: 1.5, propertyType: 'Apartment', roomType: 'Entire home/apartment', address: { full: `Street ${k}, Skopje`, city: 'Skopje', country: 'North Macedonia', lat: 42, lng: 21.4 }, timezone: 'Europe/Skopje', defaultCheckInTime: '15:00', defaultCheckOutTime: '11:00', prices: { basePrice: 70, currency: 'EUR' }, tags: ['city'], createdAt: iso(T0 + k * 3600000) });
  const reservations = [];
  const add = (k, t) => reservations.push({ _id: oid(5000 + k), confirmationCode: `GY-${k}`, status: 'confirmed', source: 'Airbnb', listingId: oid(1 + (k % 5)), guestId: oid(9000 + (k % 30)), checkIn: iso(t + 10 * DAY), checkOut: iso(t + 12 * DAY), nightsCount: 2, guestsCount: 2, money: { fareAccommodation: 140, totalPaid: 160, balanceDue: 0, hostPayout: 130, currency: 'EUR' }, createdAt: iso(t), lastUpdatedAt: iso(t) });
  for (let k = 1; k <= 120; k += 1) add(k, T0 + k * DAY);
  const guests = [];
  for (let k = 0; k < 30; k += 1) guests.push({ _id: oid(9000 + k), firstName: `Ana${k}`, lastName: 'Test', fullName: `Ana${k} Test`, email: `g${k}@example.com`, phone: null, createdAt: iso(T0) });
  const page = (rows, q) => {
    const limit = Math.min(Number(q.get('limit') || 25), 100);
    const skip = Number(q.get('skip') || 0);
    return { json: { results: rows.slice(skip, skip + limit), count: rows.length, limit, skip } };
  };
  const handler = (req) => {
    if (req.path === '/oauth2/token') {
      const b = req.body || {};
      if (b.grant_type !== 'client_credentials' || b.scope !== 'open-api' || b.client_id !== ID || b.client_secret !== SECRET) return { status: 401, json: { error: 'invalid_client', error_description: 'Client authentication failed' } };
      tokens += 1;
      return { json: { token_type: 'Bearer', expires_in: 86400, access_token: TOKEN, scope: 'open-api' } };
    }
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { message: 'Too many requests' } } };
    if (req.path === '/v1/listings') return page(listings, req.query);
    if (req.path === '/v1/guests-crud') return page(guests, req.query);
    if (req.path === '/v1/reservations') {
      const f = JSON.parse(req.query.get('filters') || '[]').find((x) => x.field === 'lastUpdatedAt');
      const rows = reservations.filter((r) => !f || r.lastUpdatedAt >= f.value).sort((a, b) => (a.lastUpdatedAt < b.lastUpdatedAt ? -1 : 1));
      const want = (req.query.get('fields') || '').split(' ');
      return page(rows.map((r) => Object.fromEntries(Object.entries(r).filter(([k]) => k === '_id' || want.includes(k)))), req.query);
    }
    return { status: 404, json: { error: { message: 'Not found' } } };
  };
  return { id: ID, secret: SECRET, handler, tokens: () => tokens, advance: () => { reservations[0].status = 'canceled'; reservations[0].lastUpdatedAt = iso(Date.now() - 60000); add(121, Date.now() - 30000); } };
};

module.exports = { createGuestyApi, ORIGIN };
