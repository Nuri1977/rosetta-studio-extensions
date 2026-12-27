'use strict';
// End to end against recorded Typesense answers (tests/recorded/typesenseApi.js,
// sample data written by hand in the shape of Typesense's API reference, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one busy answer on the way), then a new
// collection with the alias moved to it, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTypesenseApi, ORIGIN } = require('./recorded/typesenseApi');
const connector = require('../main');

const api = createTypesenseApi();

runRecordedApiSuite({
  name: 'Typesense',
  type: 'source-typesense',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /Typesense refused the API key \(Forbidden/,
  streams: ['collections', 'aliases', 'keys', 'stopwords', 'presets'],
  first: { collections: 2, aliases: 1, keys: 2, stopwords: 1, presets: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { collections: 3, aliases: 1, keys: 2, stopwords: 1, presets: 1 },
  after: async ({ warehouse }) => {
    const [a] = await warehouse("SELECT collection_name FROM raw.aliases WHERE name = 'products_live'");
    assert.deepEqual(a, { collection_name: 'products_v2' });
    const [c] = await warehouse("SELECT num_documents::INTEGER AS n, strftime(created_at AT TIME ZONE 'UTC', '%Y-%m-%d') AS d FROM raw.collections WHERE name = 'products'");
    assert.deepEqual(c, { n: 1250, d: '2026-10-01' });
  },
});
