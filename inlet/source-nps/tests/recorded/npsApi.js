'use strict';
// Recorded National Park Service API v1 for the tests, written by hand in the
// shape of its documentation (www.nps.gov/subjects/developer/api-documentation.htm);
// NOT captured from the real API. Every value in it is made up.
//
// The key goes in the X-Api-Key header. Lists take limit, start, parkCode and
// stateCode (both comma lists) and answer { total, limit, start, data } with
// the counts as text. A bad key answers 403 { error: { code, message } }.

const ORIGIN = 'https://developer.nps.gov';
const KEY = 'nps0123456789abcdef0123456789abcdef01234';

const createNpsApi = () => {
  let added = false;
  let calls = 0;
  const park = (code, name, states) => ({ id: `ID-${code}`, url: `https://www.nps.gov/${code}/index.htm`, fullName: `${name} National Park`, parkCode: code, description: `About ${name}.`, latitude: '44.59824417', longitude: '-110.5471695', latLong: 'lat:44.59, long:-110.54', activities: [{ id: 'A1', name: 'Hiking' }, { id: 'A2', name: 'Camping' }], topics: [{ id: 'T1', name: 'Geology' }], states, contacts: { phoneNumbers: [], emailAddresses: [] }, entranceFees: [{ cost: '35.00', title: 'Private Vehicle' }], operatingHours: [], addresses: [], images: [], weatherInfo: 'Cold winters.', name, designation: 'National Park', directionsInfo: 'Five entrances.' });
  const data = () => ({
    parks: [park('yell', 'Yellowstone', 'ID,MT,WY'), park('grca', 'Grand Canyon', 'AZ'), park('yose', 'Yosemite', 'CA')],
    alerts: [{ id: 'AL1', url: '', title: 'Road closed', parkCode: 'yell', description: 'Snow.', category: 'Park Closure', lastIndexedDate: '2026-12-20 10:15:00.0' }, ...(added ? [{ id: 'AL2', url: '', title: 'Ice on trails', parkCode: 'yose', description: 'Take care.', category: 'Caution', lastIndexedDate: '2026-12-24 08:00:00.0' }] : [])],
    campgrounds: [{ id: 'C1', url: '', name: 'Madison', parkCode: 'yell', description: 'Near the river.', latitude: '44.64', longitude: '-110.86', reservationInfo: 'Reserve ahead.', reservationUrl: 'https://www.recreation.gov/', fees: [{ cost: '32.00' }], numberOfSitesReservable: '278', numberOfSitesFirstComeFirstServe: '0', campsites: { totalSites: '278' }, amenities: { showers: ['None'] }, operatingHours: [] }],
    visitorcenters: [{ id: 'V1', url: '', name: 'Old Faithful Visitor Education Center', parkCode: 'yell', description: 'Exhibits.', latitude: '44.45', longitude: '-110.83', directionsInfo: 'By the geyser.', operatingHours: [], addresses: [], contacts: {} }, { id: 'V2', url: '', name: 'Yavapai Geology Museum', parkCode: 'grca', description: '', latitude: '', longitude: '', directionsInfo: '', operatingHours: [], addresses: [], contacts: {} }],
    newsreleases: [{ id: 'N1', url: '', title: 'Winter season opens', parkCode: 'yell', abstract: 'Roads open to snow coaches.', releaseDate: '2026-12-15 00:00:00.0' }],
    activities: [{ id: 'A1', name: 'Hiking' }, { id: 'A2', name: 'Camping' }, { id: 'A3', name: 'Fishing' }],
  });
  const handler = (req) => {
    const q = req.query;
    if (req.headers['x-api-key'] !== KEY) return { status: 403, json: { error: { code: 'API_KEY_INVALID', message: 'An invalid api_key was supplied.' } } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { error: { code: 'OVER_RATE_LIMIT', message: 'You have exceeded your rate limit.' } } };
    const all = data()[req.path.replace('/api/v1/', '')];
    if (!all) return { status: 404, json: { message: 'Not found' } };
    const parks = (q.get('parkCode') || '').split(',').filter(Boolean); const states = (q.get('stateCode') || '').split(',').filter(Boolean);
    const rows = all.filter((r) => (!parks.length || !r.parkCode || parks.includes(r.parkCode)) && (!states.length || !r.states || states.some((s) => r.states.split(',').includes(s))));
    const start = Number(q.get('start') || 0); const limit = Number(q.get('limit') || 50);
    return { json: { total: String(rows.length), limit: String(limit), start: String(start), data: rows.slice(start, start + limit) } };
  };
  return { handler, advance: () => { added = true; } };
};

module.exports = { createNpsApi, ORIGIN, KEY };
