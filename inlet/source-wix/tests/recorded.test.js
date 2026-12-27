'use strict';
// End to end against recorded Wix answers (tests/recorded/wixApi.js, sample data
// written by hand in the shape of the Wix REST APIs, not captured from Wix):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one rate limit answer on the way), then a new order, an older order that was
// fulfilled and a product that sold out, and an incremental sync that reads
// only orders changed since the last one read.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createWixApi, ORIGIN } = require('./recorded/wixApi');
const connector = require('../main');

const api = createWixApi();

runRecordedApiSuite({
  name: 'Wix',
  type: 'source-wix',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, site_id: ` https://manage.wix.com/dashboard/${api.site}/home ` },
  badConfig: { api_key: 'wrong', site_id: api.site },
  badMessage: /Wix refused the API key or site ID \(Unauthorized: invalid API key\)/,
  streams: ['contacts', 'products', 'collections', 'orders'],
  first: { contacts: 1005, products: 120, collections: 1, orders: 250 },
  // The last order read again (at the cursor), the fulfilled one and the new one.
  second: { contacts: 1005, products: 120, collections: 1, orders: 3 },
  after: async ({ n, warehouse, requests }) => {
    const offsets = requests.filter((r) => r.path === '/stores/v1/products/query').map((r) => r.body.query.paging.offset);
    assert.deepEqual(offsets.slice(-2), [0, 100]);
    const searches = requests.filter((r) => r.path === '/ecom/v1/orders/search');
    assert.equal(searches[0].body.search.cursorPaging.cursor ?? null, null);
    assert.ok(searches.some((r) => r.body.search.cursorPaging.cursor));
    assert.equal(await n('SELECT count(*) AS n FROM raw.orders'), 251);
    assert.equal(await n("SELECT count(*) AS n FROM raw.orders WHERE fulfillment_status = 'FULFILLED' AND id = 'ord-10'"), 1);
    const [o] = await warehouse("SELECT total, line_item_count::INTEGER AS c FROM raw.orders WHERE id = 'ord-1'");
    assert.deepEqual({ ...o }, { total: 30, c: 1 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.products WHERE NOT in_stock AND id = 'prod-1'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.contacts WHERE company = 'Acme' AND labels::VARCHAR LIKE '%vip%'"), 1);
  },
});
