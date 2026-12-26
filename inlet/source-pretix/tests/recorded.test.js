'use strict';
// End to end against recorded pretix answers (tests/recorded/pretixApi.js,
// sample data written by hand in the shape of pretix's API documentation, not
// captured from a real organizer): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a cancelled order and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPretixApi, ORIGIN } = require('./recorded/pretixApi');
const connector = require('../main');

const api = createPretixApi();

runRecordedApiSuite({
  name: 'pretix',
  type: 'source-pretix',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { organizer: ' acme ', api_token: ` ${api.token} `, server_url: `${ORIGIN}/api/v1/` },
  badConfig: { organizer: 'acme', api_token: 'wrong', server_url: ORIGIN },
  badMessage: /pretix refused the API token \(Invalid token\.\)/,
  streams: ['events', 'orders', 'order_positions'],
  first: { events: 2, orders: 60, order_positions: 120 },
  // The last order again (the cursor is inclusive) and the cancelled one.
  second: { events: 2, orders: 2, order_positions: 4 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/organizers/acme/orders/' && r.query.get('page') === '2' && r.query.get('ordering') === 'last_modified'));
    const [o] = await warehouse("SELECT status, total, payments->>'$[0].provider' AS p FROM raw.orders WHERE code = 'A0004'");
    assert.deepEqual(o, { status: 'c', total: 46, p: 'stripe' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.order_positions WHERE canceled AND \"order\" = 'A0004' AND event = 'conf26'"), 2);
    assert.equal(await n("SELECT count(*) AS n FROM raw.events WHERE name->>'en' = 'Event conf26'"), 1);
  },
});
