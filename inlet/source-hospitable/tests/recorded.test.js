'use strict';
// End to end against recorded Hospitable answers (tests/recorded/hospitableApi.js,
// sample data written by hand in the shape of Hospitable's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new reservation and a renamed property and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHospitableApi, ORIGIN } = require('./recorded/hospitableApi');
const connector = require('../main');

const api = createHospitableApi();

runRecordedApiSuite({
  name: 'Hospitable',
  type: 'source-hospitable',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token: ` ${api.token} `, start_date: '2026-01-01' },
  badConfig: { token: 'wrong' },
  badMessage: /Hospitable refused the access token \(Unauthenticated\.\)/,
  streams: ['properties', 'reservations', 'reviews'],
  first: { properties: 2, reservations: 115, reviews: 3 },
  second: { properties: 2, reservations: 116, reviews: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/reservations' && r.query.get('properties[]') === 'prop-1' && r.query.get('page') === '2'), 'pages each property');
    const [r] = await warehouse("SELECT property_id AS p, pet_count AS c, status_category AS s FROM raw.reservations WHERE id = 'res-prop-1-0'");
    assert.deepEqual({ ...r }, { p: 'prop-1', c: 1n, s: 'accepted' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.properties WHERE name = 'Beach house 1, renamed'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.reviews WHERE property_id = 'prop-1' AND response = 'Thank you!'"), 1);
  },
});
