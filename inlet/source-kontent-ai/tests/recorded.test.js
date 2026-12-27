'use strict';
// End to end against recorded Kontent.ai answers (tests/recorded/kontentApi.js,
// sample data written by hand in the shape of the Delivery API reference, not
// captured from a real environment): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one busy answer on the way), then an
// edited item and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKontentApi, ORIGIN } = require('./recorded/kontentApi');
const connector = require('../main');

const api = createKontentApi();

runRecordedApiSuite({
  name: 'Kontent.ai',
  type: 'source-kontent-ai',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { environment_id: ` ${api.env} `, api_key: api.key },
  badConfig: { environment_id: api.env, api_key: 'wrong' },
  badMessage: /Kontent.ai refused the Delivery API key/,
  streams: ['items', 'types', 'taxonomies', 'languages'],
  first: { items: 3, types: 2, taxonomies: 1, languages: 2 },
  // Items changed after the newest change seen.
  second: { items: 1, types: 2, taxonomies: 1, languages: 2 },
  after: async ({ warehouse }) => {
    const [i] = await warehouse("SELECT name, type, language FROM raw.items WHERE id = 'a1'");
    assert.deepEqual(i, { name: 'Coffee guide (2027)', type: 'article', language: 'en-US' });
    const [n] = await warehouse('SELECT count(*)::INTEGER AS n FROM raw.items');
    assert.deepEqual(n, { n: 3 });
  },
});
