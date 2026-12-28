'use strict';
// End to end against recorded Cloudbeds answers (tests/recorded/cloudbedsApi.js,
// sample data written by hand in the shape of Cloudbeds's API documentation,
// not captured from a real account): check, discover, a first sync into
// DuckDB property by property (with one rate limit answer on the way), then
// changed reservations and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCloudbedsApi, ORIGIN } = require('./recorded/cloudbedsApi');
const connector = require('../main');

const api = createCloudbedsApi();

runRecordedApiSuite({
  name: 'Cloudbeds',
  type: 'source-cloudbeds',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Cloudbeds refused the API key \(Invalid API key\)/,
  streams: ['properties', 'room_types', 'reservations'],
  first: { properties: 2, room_types: 3, reservations: 140 },
  // Changed since the newest one read: the last one again, the changed one and the new one.
  second: { properties: 2, room_types: 3, reservations: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1.2/getReservations' && r.query.get('pageNumber') === '2' && r.query.get('propertyID') === '1001'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.reservations'), 141);
    const [r] = await warehouse("SELECT status, property_id AS p, adults::INT AS a FROM raw.reservations WHERE reservation_id = '8000001'");
    assert.deepEqual({ ...r }, { status: 'canceled', p: '1001', a: 2 });
    const [t] = await warehouse("SELECT property_id AS p, is_private AS x FROM raw.room_types WHERE room_type_id = 'r3'");
    assert.deepEqual({ ...t }, { p: '1002', x: false });
  },
});
