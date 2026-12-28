'use strict';
// End to end against recorded Rezdy answers (tests/recorded/rezdyApi.js,
// sample data written by hand in the shape of Rezdy's API documentation, not
// captured from a real account): check, discover, a first sync into DuckDB
// (with one rate limit answer on the way), then changed bookings and a second
// sync. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRezdyApi, ORIGIN } = require('./recorded/rezdyApi');
const connector = require('../main');

const api = createRezdyApi();

runRecordedApiSuite({
  name: 'Rezdy',
  type: 'source-rezdy',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Rezdy refused the API key \(Invalid apiKey\)/,
  streams: ['products', 'bookings', 'categories'],
  first: { products: 7, bookings: 230, categories: 2 },
  // Changed since the newest one read: the last one again, the changed one and the new one.
  second: { products: 7, bookings: 3, categories: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/bookings' && r.query.get('offset') === '200'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.bookings'), 231);
    const [b] = await warehouse("SELECT status, customer_id::INT AS c, total_amount AS t FROM raw.bookings WHERE order_number = 'R00001'");
    assert.deepEqual({ ...b }, { status: 'CANCELLED', c: 3001, t: 52 });
    const [p] = await warehouse("SELECT name, duration_minutes::INT AS d FROM raw.products WHERE product_code = 'P1003'");
    assert.deepEqual({ ...p }, { name: 'Boat tour 3', d: 120 });
  },
});
