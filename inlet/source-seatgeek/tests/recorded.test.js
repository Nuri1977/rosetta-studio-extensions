'use strict';
// End to end against a recorded SeatGeek Platform API
// (tests/recorded/seatgeekApi.js, sample data written by hand in the shape of
// the documented API, not captured from the real service): check, discover,
// a first sync into a DuckDB warehouse, then a
// price change and a second sync that reads the upcoming events again.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSeatgeekApi, ORIGIN } = require('./recorded/seatgeekApi');
const connector = require('../main');

const api = createSeatgeekApi();

runRecordedApiSuite({
  name: 'SeatGeek',
  type: 'source-seatgeek',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { client_id: 'test-client', city: 'Chicago', performers: 'sample-band' },
  streams: ['events', 'venues', 'performers', 'taxonomies'],
  first: { events: 3, venues: 1, performers: 1, taxonomies: 2 },
  second: { events: 3, venues: 1, performers: 1, taxonomies: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT id, lowest_price, datetime_utc::VARCHAR AS t, performers FROM raw.events ORDER BY id");
    assert.equal(rows.length, 3);
    assert.equal(rows[0].lowest_price, 60);
    assert.deepEqual(JSON.parse(rows[0].performers), ['sample-band']);
  },
});
