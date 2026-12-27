'use strict';
// End to end against recorded TidyCal answers (tests/recorded/tidycalApi.js,
// sample data written by hand in the shape of TidyCal's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// booking and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTidycalApi, ORIGIN } = require('./recorded/tidycalApi');
const connector = require('../main');

const api = createTidycalApi();

runRecordedApiSuite({
  name: 'TidyCal',
  type: 'source-tidycal',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /TidyCal refused the token \(Unauthenticated\.\)/,
  streams: ['bookings', 'booking_types', 'contacts', 'teams'],
  first: { bookings: 105, booking_types: 1, contacts: 2, teams: 1 },
  second: { bookings: 106, booking_types: 1, contacts: 2, teams: 1 },
  after: async ({ n, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/bookings' && r.query.get('page') === '2'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.bookings WHERE cancelled_at IS NOT NULL AND contact_email LIKE 'guest%'"), 1);
  },
});
