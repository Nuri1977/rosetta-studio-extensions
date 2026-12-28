'use strict';
// Recorded Cloudbeds API for the tests, written by hand in the shape of
// Cloudbeds's API v1.2 documentation (hotels.cloudbeds.com/api/v1.2/docs); NOT
// captured from a real account. Every name in it is made up.
//
// x-api-key header on https://api.cloudbeds.com/api/v1.2. Lists answer
// { success, data, count, total } with pageNumber and pageSize (100 at most);
// getReservations takes propertyID and modifiedFrom (YYYY-MM-DD HH:MM:SS).
// Errors are { success: false, message }. One 429.

const ORIGIN = 'https://api.cloudbeds.com';
const KEY = 'cbat_recorded_key';
const DAY = 86400000;
const stamp = (t) => new Date(t).toISOString().slice(0, 19).replace('T', ' ');

const createCloudbedsApi = () => {
  let calls = 0;
  const T0 = Date.now() - 90 * DAY;
  const hotels = [{ propertyID: '1001', propertyName: 'Lake Hotel', propertyImage: [], propertyDescription: 'By the lake', propertyTimezone: 'Europe/Skopje', propertyCurrency: { currencyCode: 'EUR', currencySymbol: '€', currencyPosition: 'before' } }, { propertyID: '1002', propertyName: 'City Hostel', propertyImage: [], propertyDescription: '', propertyTimezone: 'Europe/Skopje', propertyCurrency: { currencyCode: 'MKD', currencySymbol: 'ден', currencyPosition: 'after' } }];
  const roomTypes = [['1001', 'r1', 'Double'], ['1001', 'r2', 'Suite'], ['1002', 'r3', 'Dorm bed']].map(([p, id, n]) => ({ roomTypeID: id, propertyID: p, roomTypeName: n, roomTypeNameShort: n.slice(0, 3).toUpperCase(), roomTypeDescription: '', isPrivate: id !== 'r3', maxGuests: 2, adultsIncluded: 2, childrenIncluded: 0, roomTypeUnits: 5, roomTypeFeatures: ['wifi'], roomTypePhotos: [] }));
  const res = [];
  const add = (k, t, p) => res.push({ propertyID: p, reservationID: `${8000000 + k}`, dateCreated: stamp(t), dateModified: stamp(t), status: 'confirmed', guestID: `${700 + k}`, guestName: `Guest ${k}`, startDate: stamp(t + 7 * DAY).slice(0, 10), endDate: stamp(t + 9 * DAY).slice(0, 10), adults: '2', children: '0', balance: 0, sourceName: 'Website', sourceID: 's-1', thirdPartyIdentifier: null, allotmentBlockCode: null });
  for (let k = 1; k <= 140; k += 1) add(k, T0 + k * 12 * 3600000, k % 4 ? '1001' : '1002');
  const page = (rows, q) => {
    const size = Math.min(Number(q.get('pageSize') || 100), 100);
    const p = Number(q.get('pageNumber') || 1);
    const data = rows.slice((p - 1) * size, p * size);
    return { json: { success: true, data, count: data.length, total: rows.length } };
  };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { success: false, message: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { success: false, message: 'Too Many Requests' } };
    const q = req.query;
    if (req.path === '/api/v1.2/getHotels') return page(hotels, q);
    if (req.path === '/api/v1.2/getRoomTypes') return page(roomTypes.filter((r) => r.propertyID === q.get('propertyIDs')), q);
    if (req.path === '/api/v1.2/getReservations') {
      const from = q.get('modifiedFrom');
      if (from && !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(from)) return { status: 400, json: { success: false, message: `Bad modifiedFrom ${from}` } };
      return page(res.filter((r) => r.propertyID === q.get('propertyID') && (!from || r.dateModified >= from)), q);
    }
    return { status: 404, json: { success: false, message: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => { res[0].status = 'canceled'; res[0].dateModified = stamp(Date.now() - 60000); add(141, Date.now() - 30000, '1001'); } };
};

module.exports = { createCloudbedsApi, ORIGIN };
