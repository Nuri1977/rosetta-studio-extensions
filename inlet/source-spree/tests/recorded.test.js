'use strict';
// End to end against recorded Spree Commerce Platform API answers
// (tests/recorded/spreeApi.js, sample data written by hand in the shape of
// Spree's API reference, not captured from a real store): an app token, check,
// discover, a first sync of every stream into a DuckDB warehouse (with one
// rate limit answer on the way), then a new and a changed order and an
// incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSpreeApi, ORIGIN } = require('./recorded/spreeApi');
const connector = require('../main');

const api = createSpreeApi();

runRecordedApiSuite({
  name: 'Spree Commerce',
  type: 'source-spree',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ' https://shop.example.com/admin ', client_id: ` ${api.clientId} `, client_secret: api.clientSecret },
  badConfig: { url: ORIGIN, client_id: api.clientId, client_secret: 'wrong' },
  badMessage: /Client authentication failed/,
  streams: ['orders', 'products', 'variants', 'users', 'taxons'],
  first: { orders: 230, products: 1, variants: 1, users: 1, taxons: 1 },
  // From the saved time on (the newest record again, inclusive), with the new
  // and the changed order; taxons are read whole.
  second: { orders: 3, products: 1, variants: 1, users: 1, taxons: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/platform/orders' && r.query.get('page') === '3'));
    assert.ok(requests.some((r) => r.path === '/api/v2/platform/orders' && r.query.get('filter[updated_at_gteq]')));
    assert.equal(await n("SELECT count(*) AS n FROM raw.orders WHERE shipment_state = 'returned'"), 1);
    const [v] = await warehouse("SELECT sku AS s, price AS p, json_extract_string(relationships, '$.product.data.id') AS pr FROM raw.variants");
    assert.deepEqual({ ...v }, { s: 'TOTE-1', p: '19.99', pr: '1' });
  },
});
