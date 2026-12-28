'use strict';
// End to end against recorded Mapbox answers (tests/recorded/mapboxApi.js,
// sample data written by hand in the shape of the Mapbox API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer and a Link header
// page on the way), then a new tileset and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMapboxApi, ORIGIN } = require('./recorded/mapboxApi');
const connector = require('../main');

const api = createMapboxApi();

runRecordedApiSuite({
  name: 'Mapbox',
  type: 'source-mapbox',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_token: ' sk.mbx ', username: 'acme-maps' },
  badConfig: { access_token: 'wrong', username: 'acme-maps' },
  badMessage: /Mapbox refused the access token/,
  streams: ['styles', 'tilesets', 'datasets', 'uploads', 'tokens'],
  first: { styles: 1, tilesets: 2, datasets: 1, uploads: 1, tokens: 2 },
  second: { styles: 1, tilesets: 3, datasets: 1, uploads: 1, tokens: 2 },
  after: async ({ warehouse }) => {
    const cols = await warehouse("SELECT column_name FROM information_schema.columns WHERE table_schema = 'raw' AND table_name = 'tokens'");
    assert.ok(!cols.some((c) => c.column_name === 'token'), 'never keeps the token itself');
    const [t] = await warehouse("SELECT is_default, scopes::VARCHAR AS s FROM raw.tokens WHERE id = 'tok1'");
    assert.deepEqual({ ...t }, { is_default: true, s: '["styles:tiles","styles:read"]' });
    const [d] = await warehouse('SELECT features::INT AS f FROM raw.datasets');
    assert.deepEqual({ ...d }, { f: 13 });
  },
});
