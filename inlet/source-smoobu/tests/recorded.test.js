'use strict';
// End to end against recorded Smoobu answers (tests/recorded/smoobuApi.js,
// sample data written by hand in the shape of Smoobu's API documentation, not
// captured from a real account): check, discover, a first sync into DuckDB
// (with one rate limit answer on the way), then changed reservations and a
// second sync. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSmoobuApi, ORIGIN } = require('./recorded/smoobuApi');
const connector = require('../main');

const api = createSmoobuApi();

runRecordedApiSuite({
  name: 'Smoobu',
  type: 'source-smoobu',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Smoobu refused the API key \(Invalid API key\)/,
  streams: ['apartments', 'apartment_details', 'reservations'],
  first: { apartments: 2, apartment_details: 2, reservations: 130 },
  // Changed from the day of the newest one read: the last one, the changed one and the new one.
  second: { apartments: 2, apartment_details: 2, reservations: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/reservations' && r.query.get('page') === '2'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.reservations'), 131);
    const [b] = await warehouse("SELECT guest_name AS g, reference_id AS r, apartment_id::INT AS a, is_blocked_booking AS x FROM raw.reservations WHERE id = 501");
    assert.deepEqual({ ...b }, { g: 'Guest One', r: 'R1', a: 11, x: false });
    const [d] = await warehouse('SELECT city, max_occupancy::INT AS m, price_minimal AS p FROM raw.apartment_details WHERE id = 11');
    assert.deepEqual({ ...d }, { city: 'Ohrid', m: 4, p: 50 });
  },
});
