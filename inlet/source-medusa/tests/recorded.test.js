'use strict';
// End to end against recorded Medusa answers (tests/recorded/medusaApi.js,
// sample data written by hand in the shape of the Medusa v2 Admin API
// reference, not captured from a real store): check, discover, a first sync
// of every stream into a DuckDB warehouse (with one rate limit answer on the
// way), then an edited product and a new order and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMedusaApi, ORIGIN } = require('./recorded/medusaApi');
const connector = require('../main');

const api = createMedusaApi();

runRecordedApiSuite({
  name: 'Medusa',
  type: 'source-medusa',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: `${ORIGIN}/admin/`, api_key: ` ${api.key} ` },
  badConfig: { base_url: ORIGIN, api_key: 'sk_wrong' },
  badMessage: /Medusa refused the secret API key \(Unauthorized\)/,
  streams: ['products', 'orders', 'customers', 'regions', 'product_categories'],
  first: { products: 120, orders: 30, customers: 1, regions: 1, product_categories: 1 },
  // From the newest updated_at read: the newest product again and the edited
  // one, the newest order again and the new one, the customer again.
  second: { products: 2, orders: 2, customers: 1, regions: 1, product_categories: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/admin/products' && r.query.get('offset') === '100'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.orders'), 31);
    const [p] = await warehouse("SELECT title AS t, variant_count AS v, status AS s FROM raw.products WHERE id = 'prod_3'");
    assert.deepEqual({ ...p }, { t: 'Shirt 3 (sale)', v: 2n, s: 'published' });
    const [r] = await warehouse("SELECT json_extract_string(countries, '$[1]') AS c FROM raw.regions");
    assert.deepEqual({ ...r }, { c: 'de' });
  },
});
