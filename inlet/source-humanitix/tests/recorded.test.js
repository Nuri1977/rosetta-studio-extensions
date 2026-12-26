'use strict';
// End to end against recorded Humanitix answers (tests/recorded/humanitixApi.js,
// sample data written by hand in the shape of Humanitix's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// order and a second sync that reads only what changed (since is inclusive,
// so the newest order read before comes again).
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHumanitixApi, ORIGIN } = require('./recorded/humanitixApi');
const connector = require('../main');

const api = createHumanitixApi();

runRecordedApiSuite({
  name: 'Humanitix',
  type: 'source-humanitix',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Humanitix refused the API key \(Invalid API key\)/,
  streams: ['events', 'orders', 'tickets', 'tags'],
  first: { events: 2, orders: 111, tickets: 111, tags: 1 },
  second: { events: 2, orders: 2, tickets: 2, tags: 1 },
  after: async ({ n, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/events/e1/orders' && r.query.get('page') === '2'));
    assert.ok(requests.some((r) => r.path === '/v1/events/e2/tickets' && r.query.get('since')));
    assert.equal(await n("SELECT count(*) AS n FROM raw.orders WHERE event_id = 'e2'"), 2);
  },
});
