'use strict';
// End to end against recorded Directus answers (tests/recorded/directusApi.js,
// sample data written by hand in the shape of Directus's API reference, not
// captured from a real project): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new item and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDirectusApi, ORIGIN } = require('./recorded/directusApi');
const connector = require('../main');

const api = createDirectusApi();

runRecordedApiSuite({
  name: 'Directus',
  type: 'source-directus',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ' https://acme.directus.app/ ', token: ` ${api.key} ` },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /Directus refused the static token \(Invalid user credentials\.\)/,
  streams: ['collections', 'fields', 'items'],
  first: { collections: 2, fields: 3, items: 411 },
  // Every stream is read whole again, with the new item.
  second: { collections: 2, fields: 3, items: 412 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/items/products' && r.query.get('offset') === '400'));
    assert.ok(!requests.some((r) => r.path.includes('directus_users') || r.path.endsWith('/shop')));
    assert.equal(await n("SELECT count(*) AS n FROM raw.items WHERE collection = 'products'"), 411);
    const [r] = await warehouse("SELECT json_extract_string(data, '$.name') AS name, json_extract_string(data, '$.status') AS s FROM raw.items WHERE collection = 'products' AND id = '1'");
    assert.deepEqual({ ...r }, { name: 'Product 0', s: 'draft' });
  },
});
