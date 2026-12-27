'use strict';
// End to end against recorded Sortly answers (tests/recorded/sortlyApi.js,
// sample data written by hand in the shape of Sortly's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new and an edited item and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSortlyApi, ORIGIN } = require('./recorded/sortlyApi');
const connector = require('../main');

const api = createSortlyApi();

runRecordedApiSuite({
  name: 'Sortly',
  type: 'source-sortly',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { secret_key: ` ${api.key} ` },
  badConfig: { secret_key: 'wrong' },
  badMessage: /Sortly refused the secret key \(Invalid secret key\)/,
  streams: ['items', 'custom_fields', 'units'],
  first: { items: 240, custom_fields: 2, units: 2 },
  second: { items: 241, custom_fields: 2, units: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/items' && r.query.get('page') === '3'), 'pages through the items');
    const [i] = await warehouse('SELECT quantity::INT AS q, parent_id::INT AS p, type AS t FROM raw.items WHERE id = 3005');
    assert.deepEqual({ ...i }, { q: 0, p: 3000, t: 'item' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.items WHERE type = 'folder'"), 13);
    assert.equal(await n('SELECT count(*) AS n FROM raw.items WHERE parent_id IS NULL'), 13);
  },
});
