'use strict';
// End to end against recorded Ticketmaster answers (tests/recorded/ticketmasterApi.js,
// sample data written by hand in the shape of the Discovery API v2
// documentation, not captured from the real API): check, discover, a first sync
// of every stream into a DuckDB warehouse (events in 7-day windows, with one
// rate limit answer on the way), then a new event and a second sync.
// The recorded events are dated from tomorrow on, so the windows reach them.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTicketmasterApi, ORIGIN, KEY } = require('./recorded/ticketmasterApi');
const connector = require('../main');

const api = createTicketmasterApi();

runRecordedApiSuite({
  name: 'Ticketmaster',
  type: 'source-ticketmaster',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${KEY} `, country_code: 'us', city: 'Chicago', days_ahead: 60 },
  badConfig: { api_key: 'wrong' },
  badMessage: /Ticketmaster refused the consumer key/,
  streams: ['events', 'venues', 'classifications'],
  first: { events: 2, venues: 2, classifications: 2 },
  second: { events: 3, venues: 2, classifications: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.filter((r) => r.path === '/discovery/v2/events.json').every((r) => r.query.get('city') === 'Chicago' && r.query.get('countryCode') === 'US'), 'filters by country and city');
    const [v] = await warehouse("SELECT city, latitude, upcoming_events FROM raw.venues WHERE id = 'KovZ1'");
    assert.deepEqual({ ...v }, { city: 'Chicago', latitude: 41.88, upcoming_events: 4n });
    const [e] = await warehouse("SELECT venue_name, price_min, segment, status, attractions FROM raw.events WHERE id = 'vvG1C'");
    assert.deepEqual({ ...e, attractions: JSON.parse(e.attractions) }, { venue_name: 'Made-up Hall', price_min: 35, segment: 'Music', status: 'rescheduled', attractions: ['Made-up Comedy Night'] });
  },
});
