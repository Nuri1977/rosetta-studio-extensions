'use strict';
// End to end against recorded Lodgify answers (tests/recorded/lodgifyApi.js,
// sample data written by hand in the shape of Lodgify's API documentation, not
// captured from a real account): check, discover, a first sync into DuckDB
// (with one rate limit answer on the way), then changed bookings and a second
// sync. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLodgifyApi, ORIGIN } = require('./recorded/lodgifyApi');
const connector = require('../main');

const api = createLodgifyApi();
const config = { api_key: ` ${api.key} ` };

runRecordedApiSuite({
  name: 'Lodgify',
  type: 'source-lodgify',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config,
  badConfig: { api_key: 'wrong' },
  badMessage: /Lodgify refused the API key \(Invalid API key\)/,
  streams: ['properties', 'rooms', 'bookings'],
  first: { properties: 53, rooms: 3, bookings: 60 },
  // Bookings changed since the newest one read: the last one again, the changed one and the new one.
  second: { properties: 53, rooms: 3, bookings: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/properties' && r.query.get('page') === '2'));
    assert.ok(requests.some((r) => r.path === '/v2/properties/1002/rooms'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.bookings'), 61);
    const [b] = await warehouse("SELECT status, guest_name AS g, property_id::INT AS p FROM raw.bookings WHERE id = 9001");
    assert.deepEqual({ ...b }, { status: 'Declined', g: 'Guest 1', p: 1002 });
    const [r] = await warehouse('SELECT property_id::INT AS p, max_people::INT AS m FROM raw.rooms WHERE id = 503');
    assert.deepEqual({ ...r }, { p: 1002, m: 2 });
  },
});
