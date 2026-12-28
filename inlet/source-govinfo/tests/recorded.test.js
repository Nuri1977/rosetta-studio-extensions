'use strict';
// End to end against recorded GovInfo answers (tests/recorded/govinfoApi.js,
// sample data written by hand in the shape of the GovInfo API documentation,
// not captured from the real service): check, discover, a first sync of the
// collections, ten days of changed packages of two collections and the
// packages issued in those days, read in pages of 100 through nextPage, into
// a DuckDB warehouse, then 30 hours more and a second sync from the last
// saved change and issue day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGovinfoApi, ORIGIN } = require('./recorded/govinfoApi');
const connector = require('../main');

const D = 86400000;
const start = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`) - 12 * D;
const api = createGovinfoApi(start);

runRecordedApiSuite({
  name: 'GovInfo',
  type: 'source-govinfo',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: api.KEY, collections: 'bills, FR', start_date: new Date(start).toISOString().slice(0, 10) },
  badConfig: { api_key: 'wrong', collections: 'BILLS' },
  badMessage: /invalid api_key/,
  streams: ['collections', 'packages', 'published'],
  first: { collections: 3, packages: 2 * 240, published: 2 * 240 },
  second: { collections: 3, packages: 2 * 31, published: 2 * 54 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/collections/FR/' + new Date(start).toISOString().slice(0, 19) + 'Z'), 'asks for changes since the start');
    assert.ok(requests.filter((r) => r.path.startsWith('/collections/BILLS/') && r.query.get('offsetMark') !== '*').length >= 2, 'follows nextPage');
    const [p] = await warehouse("SELECT count(*)::INT AS n FROM raw.packages WHERE collection_code = 'BILLS'");
    assert.equal(p.n, 270);
    const [q] = await warehouse("SELECT doc_class, congress FROM raw.published WHERE package_id = 'BILLS-5'");
    assert.deepEqual({ ...q }, { doc_class: 'hr', congress: '119' });
  },
});
