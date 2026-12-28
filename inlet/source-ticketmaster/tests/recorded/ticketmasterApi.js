'use strict';
// Recorded Ticketmaster Discovery API for the tests, written by hand in the
// shape of the Discovery API v2 documentation (developer.ticketmaster.com);
// NOT captured from the real API. Every value in it is made up.
//
// apikey goes in the query on app.ticketmaster.com/discovery/v2. Searches
// answer { _embedded: { events | venues | classifications: [...] }, _links,
// page: { size, totalElements, totalPages, number } }, pages from 0, with no
// _embedded when nothing matches; startDateTime and endDateTime must look like
// 2026-12-28T00:00:00Z, and size * page must stay under 1000. A bad key answers
// 401 { fault: { faultstring: 'Invalid ApiKey', detail: { errorcode } } }.

const ORIGIN = 'https://app.ticketmaster.com';
const KEY = 'TmKey0123456789abcdefABCDEF0123';

const createTicketmasterApi = () => {
  let calls = 0;
  // Event times are counted from today, so the windows from today always reach them.
  const ahead = (days, time) => `${new Date(Date.now() + days * 86400000).toISOString().slice(0, 10)}T${time}Z`;
  const events = [
    { id: 'vvG1A', at: ahead(1, '01:00:00'), city: 'Chicago', name: 'Made-up Band', venue: 'KovZ1' },
    { id: 'vvG1B', at: ahead(6, '19:30:00'), city: 'New York', name: 'Made-up Team vs Other Team', venue: 'KovZ2' },
    { id: 'vvG1C', at: ahead(18, '02:00:00'), city: 'Chicago', name: 'Made-up Comedy Night', venue: 'KovZ1' },
  ];
  const venue = (id) => ({ name: id === 'KovZ1' ? 'Made-up Hall' : 'Made-up Arena', type: 'venue', id, url: `https://www.ticketmaster.com/venue/${id}`, locale: 'en-us', postalCode: '60601', timezone: 'America/Chicago', city: { name: id === 'KovZ1' ? 'Chicago' : 'New York' }, state: { name: 'Illinois', stateCode: 'IL' }, country: { name: 'United States Of America', countryCode: 'US' }, address: { line1: '1 Made-up St' }, location: { longitude: '-87.62', latitude: '41.88' }, upcomingEvents: { _total: 4, ticketmaster: 4 } });
  const event = (e) => ({ name: e.name, type: 'event', id: e.id, test: false, url: `https://www.ticketmaster.com/event/${e.id}`, locale: 'en-us', sales: { public: { startDateTime: '2026-10-01T14:00:00Z', startTBD: false, endDateTime: e.at } }, dates: { start: { localDate: e.at.slice(0, 10), localTime: '19:00:00', dateTime: e.at }, timezone: 'America/Chicago', status: { code: e.id === 'vvG1C' ? 'rescheduled' : 'onsale' } }, classifications: [{ primary: true, segment: { id: 'KZFzniwnSyZfZ7v7nJ', name: 'Music' }, genre: { id: 'KnvZfZ7vAeA', name: 'Rock' }, subGenre: { id: 'KZazBEonSMnZfZ7v6F1', name: 'Pop' } }], priceRanges: e.id === 'vvG1B' ? undefined : [{ type: 'standard', currency: 'USD', min: 35, max: 120 }], _embedded: { venues: [venue(e.venue)], attractions: [{ name: e.name.split(' vs ')[0], id: 'K8vZ9' }] } });
  const page = (key, rows, q) => {
    const size = Number(q.get('size') || 20); const number = Number(q.get('page') || 0);
    if (size * number >= 1000) return { status: 400, json: { errors: [{ code: 'DIS1035', detail: 'API Limits Exceeded: Max paging depth exceeded. (page * size) must be less than 1,000' }] } };
    const out = { _links: { self: { href: '/discovery/v2/x' } }, page: { size, totalElements: rows.length, totalPages: Math.ceil(rows.length / size), number } };
    const slice = rows.slice(number * size, number * size + size);
    if (slice.length) out._embedded = { [key]: slice };
    return { json: out };
  };
  const handler = (req) => {
    const q = req.query;
    if (q.get('apikey') !== KEY) return { status: 401, json: { fault: { faultstring: 'Invalid ApiKey', detail: { errorcode: 'oauth.v2.InvalidApiKey' } } } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { fault: { faultstring: 'Spike arrest violation. Allowed rate : MessageRate{messagesPerPeriod=5, periodInMicroseconds=1000000}', detail: { errorcode: 'policies.ratelimit.SpikeArrestViolation' } } } };
    if (req.path === '/discovery/v2/events.json') {
      const a = q.get('startDateTime'); const b = q.get('endDateTime'); const re = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/;
      if (!re.test(a) || !re.test(b) || q.get('countryCode') !== 'US') return { status: 400, json: { errors: [{ code: 'DIS1015', detail: 'Query param with date must be of valid format YYYY-MM-DDTHH:mm:ssZ' }] } };
      return page('events', events.filter((e) => e.at >= a && e.at < b && (!q.get('city') || e.city === q.get('city'))).map(event), q);
    }
    if (req.path === '/discovery/v2/venues.json') return page('venues', ['KovZ1', 'KovZ2'].map(venue), q);
    if (req.path === '/discovery/v2/classifications.json') return page('classifications', [{ _links: {}, segment: { id: 'KZFzniwnSyZfZ7v7nJ', name: 'Music', _embedded: { genres: [{ id: 'KnvZfZ7vAeA', name: 'Rock', _embedded: { subgenres: [{ id: 'KZazBEonSMnZfZ7v6F1', name: 'Pop' }] } }] } } }, { _links: {}, segment: { id: 'KZFzniwnSyZfZ7v7nE', name: 'Sports', _embedded: { genres: [] } } }, { _links: {}, type: { id: 'KZAyXgnZfZ7v7n1', name: 'Undefined' } }], q);
    return { status: 404, json: { errors: [{ code: 'DIS1004', detail: 'Resource not found' }] } };
  };
  return { handler, advance: () => { events.push({ id: 'vvG1D', at: ahead(23, '01:00:00'), city: 'Chicago', name: 'Made-up Orchestra', venue: 'KovZ1' }); } };
};

module.exports = { createTicketmasterApi, ORIGIN, KEY };
