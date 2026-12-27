'use strict';
// End to end against recorded OwnerRez answers (tests/recorded/ownerrezApi.js,
// sample data written by hand in the shape of OwnerRez's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new and a cancelled booking and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOwnerrezApi, ORIGIN } = require('./recorded/ownerrezApi');
const connector = require('../main');

const api = createOwnerrezApi();

runRecordedApiSuite({
  name: 'OwnerRez',
  type: 'source-ownerrez',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { email: ` ${api.email} `, token: ` ${api.token} `, start_date: '2026-01-01' },
  badConfig: { email: api.email, token: 'wrong' },
  badMessage: /OwnerRez refused the email or token \(Invalid credentials\)/,
  streams: ['properties', 'bookings', 'guests'],
  first: { properties: 3, bookings: 120, guests: 140 },
  second: { properties: 3, bookings: 3, guests: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/guests' && r.query.get('offset') === '100'), 'follows next_page_url');
    const [b] = await warehouse('SELECT property_id AS p, arrival::VARCHAR AS a, total_owed AS o, canceled_utc IS NULL AS c FROM raw.bookings WHERE id = 9001');
    assert.deepEqual({ ...b }, { p: 2n, a: '2026-03-01', o: 375.25, c: true });
    assert.equal(await n("SELECT count(*) AS n FROM raw.bookings WHERE id = 9000 AND status = 'canceled'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.properties WHERE city = 'Tahoe'"), 3);
  },
});
