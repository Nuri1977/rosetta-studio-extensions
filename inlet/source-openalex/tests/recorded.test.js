'use strict';
// End to end against recorded OpenAlex answers (tests/recorded/openalexApi.js,
// sample data written by hand in the shape of the OpenAlex API documentation,
// not captured from the real service): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new work and a second, incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOpenalexApi, ORIGIN } = require('./recorded/openalexApi');
const connector = require('../main');

const api = createOpenalexApi();

runRecordedApiSuite({
  name: 'OpenAlex',
  type: 'source-openalex',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { institution_id: ' https://openalex.org/i136199984 ', email: 'me@uni.example', start_date: '2025-01-01' },
  badConfig: { institution_id: 'I1' },
  badMessage: /OpenAlex has no institution I1/,
  streams: ['works', 'work_authorships', 'authors', 'institution'],
  first: { works: 450, work_authorships: 900, authors: 230, institution: 1 },
  second: { works: 32, work_authorships: 64, authors: 230, institution: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/works' && r.query.get('cursor') === 'c200' && r.query.get('mailto') === 'me@uni.example'), 'follows next_cursor and sends mailto');
    assert.equal(await n('SELECT count(*) AS n FROM raw.works'), 451);
    const [w] = await warehouse("SELECT is_oa, source_name FROM raw.works WHERE id = 'https://openalex.org/W4002'");
    assert.deepEqual({ ...w }, { is_oa: true, source_name: 'Journal of Records' });
    const [a] = await warehouse("SELECT h_index FROM raw.authors WHERE id = 'https://openalex.org/A10'");
    assert.equal(a.h_index, 1n);
  },
});
