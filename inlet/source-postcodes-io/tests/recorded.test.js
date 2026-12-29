'use strict';
// End to end against a recorded Postcodes.io API (tests/recorded/postcodesIoApi.js,
// sample data written by hand in the shape of the documented API, not captured
// from the real service): check, discover, a first sync into a DuckDB warehouse
// (one asked postcode is unknown and left out), then a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPostcodesIoApi, ORIGIN } = require('./recorded/postcodesIoApi');
const connector = require('../main');

const api = createPostcodesIoApi();

runRecordedApiSuite({
  name: 'Postcodes.io',
  type: 'source-postcodes-io',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { postcodes: 'SW1A 2AA, ec1a 1bb, ZZ99 9ZZ', outcodes: 'SW1A', nearest: true },
  streams: ['postcodes', 'outcodes', 'nearest_postcodes'],
  first: { postcodes: 2, outcodes: 1, nearest_postcodes: 4 },
  second: { postcodes: 2, outcodes: 1, nearest_postcodes: 6 },
  after: async ({ warehouse }) => {
    const p = await warehouse("SELECT query, admin_district, latitude FROM raw.postcodes WHERE postcode = 'EC1A 1BB'");
    assert.deepEqual(p[0], { query: 'EC1A1BB', admin_district: 'City of London', latitude: 51.520165 });
    const o = await warehouse('SELECT admin_ward FROM raw.outcodes');
    assert.deepEqual(JSON.parse(o[0].admin_ward), ["St James's", 'Vincent Square']);
  },
});
