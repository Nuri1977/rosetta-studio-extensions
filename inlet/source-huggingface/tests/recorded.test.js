'use strict';
// End to end against recorded Hugging Face Hub answers (tests/recorded/huggingfaceApi.js,
// sample data written by hand in the shape of the Hub API documentation,
// not captured from the real service): check, discover, a first sync of the
// models (two pages for one author), datasets and Spaces of two authors into
// a DuckDB warehouse, then one new model and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHubApi, ORIGIN } = require('./recorded/huggingfaceApi');
const connector = require('../main');

const api = createHubApi();

runRecordedApiSuite({
  name: 'Hugging Face Hub',
  type: 'source-huggingface',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { authors: 'acme, beta', token: 'hf_good' },
  badConfig: { authors: 'acme', token: 'hf_bad' },
  badMessage: /refused the access token: Invalid credentials/,
  streams: ['models', 'datasets', 'spaces'],
  first: { models: 133, datasets: 4, spaces: 3 },
  second: { models: 134, datasets: 4, spaces: 3 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/models' && r.query.get('cursor') === '100'), 'follows the Link header');
    const [m] = await warehouse("SELECT count(*)::INT AS n, count(*) FILTER (WHERE gated = 'auto')::INT AS g FROM raw.models WHERE author = 'acme'");
    assert.deepEqual({ ...m }, { n: 130, g: 65 });
    const [s] = await warehouse("SELECT sdk, tags->>0 AS t FROM raw.spaces WHERE id = 'beta/space-0'");
    assert.deepEqual({ ...s }, { sdk: 'gradio', t: 'transformers' });
  },
});
