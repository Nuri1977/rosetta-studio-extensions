'use strict';
// End to end against recorded DatoCMS answers (tests/recorded/datocmsApi.js,
// sample data written by hand in the shape of DatoCMS's Content Management API
// reference, not captured from a real project): check, discover, a first sync
// of every stream into a DuckDB warehouse (with one rate limit answer on the
// way), then a new record and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDatocmsApi, ORIGIN } = require('./recorded/datocmsApi');
const connector = require('../main');

const api = createDatocmsApi();

runRecordedApiSuite({
  name: 'DatoCMS',
  type: 'source-datocms',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /DatoCMS refused the API token \(INVALID_AUTHORIZATION_HEADER\)/,
  streams: ['models', 'fields', 'records', 'uploads', 'collaborators', 'environments'],
  first: { models: 2, fields: 3, records: 510, uploads: 1, collaborators: 1, environments: 1 },
  second: { models: 2, fields: 3, records: 511, uploads: 1, collaborators: 1, environments: 1 },
  after: async ({ n, requests }) => {
    assert.ok(requests.some((r) => r.path === '/items' && r.query.get('page[offset]') === '500' && r.query.get('version') === 'current'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.records WHERE model_id = 'm1' AND json_extract_string(fields, '$.body') = 'Hello'"), 511);
  },
});
