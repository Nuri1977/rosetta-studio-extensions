'use strict';
// Recorded Hostaway API for the tests, written by hand in the shape of
// Hostaway's public API documentation (api.hostaway.com/documentation); NOT
// captured from a real account. Every name in it is made up.
//
// A token from POST /v1/accessTokens (client credentials, scope general, the
// account ID as client ID), then bearer on https://api.hostaway.com/v1. Lists
// answer { status, result, count, limit, offset }; reservations take
// latestActivityStart (a day). Errors are { status: 'fail', message }. One 429.

const ORIGIN = 'https://api.hostaway.com';
const ID = '10001';
const KEY = 'hostaway_recorded_key';
const TOKEN = 'hostaway_recorded_access';
const DAY = 86400000;
const stamp = (t) => new Date(t).toISOString().slice(0, 19).replace('T', ' ');

const createHostawayApi = () => {
  let calls = 0;
  const T0 = Date.now() - 200 * DAY;
  const listings = [];
  for (let k = 1; k <= 12; k += 1) listings.push({ id: 40000 + k, name: `Lake view ${k}`, externalListingName: `Lake view ${k}`, internalListingName: `LV${k}`, address: `Kej ${k}, Ohrid`, city: 'Ohrid', country: 'North Macedonia', countryCode: 'MK', lat: 41.11, lng: 20.8, personCapacity: 4, bedroomsNumber: 2, bathroomsNumber: 1, price: 65, currencyCode: 'EUR', timeZoneName: 'Europe/Skopje', checkInTimeStart: 15, checkOutTime: 11, isArchived: 0 });
  const reservations = [];
  const add = (k, t) => reservations.push({ id: 900000 + k, listingMapId: 40001 + (k % 12), channelId: 2018, channelName: 'airbnbOfficial', reservationId: `40001-${k}`, hostawayReservationId: `${900000 + k}`, channelReservationId: `HM${k}`, guestName: `Guest ${k}`, guestEmail: `g${k}@example.com`, guestCountry: 'DE', numberOfGuests: 2, adults: 2, children: null, arrivalDate: stamp(t + 9 * DAY).slice(0, 10), departureDate: stamp(t + 12 * DAY).slice(0, 10), nights: 3, totalPrice: 210, currency: 'EUR', status: 'new', paymentStatus: 'Paid', reservationDate: stamp(t), insertedOn: stamp(t), updatedOn: stamp(t), latestActivityOn: stamp(t) });
  for (let k = 1; k <= 180; k += 1) add(k, T0 + k * DAY);
  const conversations = [1, 2, 3].map((k) => ({ id: 70 + k, listingMapId: 40001, reservationId: 900000 + k, recipientName: `Guest ${k}`, isArchived: 0, isRead: 1, messageReceivedOn: stamp(T0 + k * DAY), messageSentOn: stamp(T0 + k * DAY + 3600000) }));
  const page = (rows, q) => {
    const limit = Math.min(Number(q.get('limit') || 100), 100);
    const offset = Number(q.get('offset') || 0);
    return { json: { status: 'success', result: rows.slice(offset, offset + limit), count: rows.length, limit, offset } };
  };
  const handler = (req) => {
    if (req.path === '/v1/accessTokens') {
      const b = req.body || {};
      if (b.grant_type !== 'client_credentials' || b.scope !== 'general' || b.client_id !== ID || b.client_secret !== KEY) return { status: 401, json: { error: 'invalid_client', error_description: 'Client authentication failed', message: 'Client authentication failed' } };
      return { json: { token_type: 'Bearer', expires_in: 15897600, access_token: TOKEN } };
    }
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 403, json: { status: 'fail', message: 'Unauthorized', result: null } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: 'fail', message: 'Too many requests', result: null } };
    if (req.path === '/v1/listings') return page(listings, req.query);
    if (req.path === '/v1/conversations') return page(conversations, req.query);
    if (req.path === '/v1/reservations') {
      const from = req.query.get('latestActivityStart') || '';
      const rows = reservations.filter((r) => r.latestActivityOn.slice(0, 10) >= from).sort((a, b) => (a.latestActivityOn < b.latestActivityOn ? 1 : -1));
      return page(rows, req.query);
    }
    return { status: 404, json: { status: 'fail', message: 'Not found', result: null } };
  };
  return { id: ID, key: KEY, handler, advance: () => { reservations[0].status = 'cancelled'; reservations[0].latestActivityOn = stamp(Date.now() - 60000); add(181, Date.now() - 30000); } };
};

module.exports = { createHostawayApi, ORIGIN };
