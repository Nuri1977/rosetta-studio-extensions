'use strict';
// End to end against recorded Zettle answers (tests/recorded/zettleApi.js,
// sample data written by hand in the shape of Zettle's API documentation, not
// captured from a real account): sign-in with the API key, check, discover, a
// first sync of every stream into a DuckDB warehouse (with one rate limit
// answer on the way), then a new purchase and a new transaction, and a second,
// incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createZettleApi, OAUTH, PURCHASE, PRODUCTS, FINANCE } = require('./recorded/zettleApi');
const connector = require('../main');

const api = createZettleApi();

runRecordedApiSuite({
  name: 'Zettle',
  type: 'source-zettle',
  connector,
  api: { origins: { [OAUTH]: api.handler, [PURCHASE]: api.handler, [PRODUCTS]: api.handler, [FINANCE]: api.handler }, advance: api.advance },
  config: { client_id: ` ${api.client} `, api_key: ` ${api.key} `, start_date: api.start },
  badConfig: { client_id: api.client, api_key: 'wrong' },
  badMessage: /Invalid API key/,
  streams: ['purchases', 'products', 'categories', 'account_transactions'],
  first: { purchases: 2400, products: 24, categories: 2, account_transactions: 2100 },
  second: { purchases: 4, products: 24, categories: 2, account_transactions: 50 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/purchases/v2' && r.query.get('lastPurchaseHash') === 'h-pu1401'), 'follows lastPurchaseHash');
    assert.ok(requests.some((r) => r.path.endsWith('/transactions') && r.query.get('offset') === '1000'), 'pages with offset');
    assert.equal(await n('SELECT count(*) AS n FROM raw.purchases'), 2401);
    const [p] = await warehouse("SELECT amount, refunded, currency FROM raw.purchases WHERE purchase_number = 50");
    assert.deepEqual({ ...p }, { amount: 500n, refunded: true, currency: 'SEK' });
  },
});
