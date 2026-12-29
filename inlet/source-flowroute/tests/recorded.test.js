'use strict';
// End to end against recorded Flowroute answers (tests/recorded/flowrouteApi.js,
// sample data written by hand in the shape of the Flowroute API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// six new messages and a second sync from the saved timestamp.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFlowrouteApi, ORIGIN } = require('./recorded/flowrouteApi');
const connector = require('../main');

const api = createFlowrouteApi();

runRecordedApiSuite({
  name: 'Flowroute',
  type: 'source-flowroute',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_key: ' fr-access ', secret_key: 'fr-secret', start_date: '2026-06-01T00:00:00Z' },
  badConfig: { access_key: 'fr-access', secret_key: 'wrong' },
  badMessage: /Flowroute refused the access key and secret key/,
  streams: ['numbers', 'routes', 'cnams', 'e911_addresses', 'messages'],
  first: { numbers: 3, routes: 2, cnams: 1, e911_addresses: 1, messages: 450 },
  second: { numbers: 3, routes: 2, cnams: 1, e911_addresses: 1, messages: 7 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2.1/messages' && r.query.get('start_date') === '2026-06-04T10:19:00.000Z'), 'reads from the saved timestamp');
    assert.equal(await n('SELECT count(*) AS n FROM raw.messages'), 456);
    const [m] = await warehouse("SELECT strftime(timestamp, '%Y-%m-%d %H:%M') AS t, amount_nanodollars::INT AS a FROM raw.messages WHERE id = 'mdr2-452'");
    assert.deepEqual({ ...m }, { t: '2026-06-04 10:52', a: 4000000 });
  },
});
