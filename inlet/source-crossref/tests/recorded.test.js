'use strict';
// End to end against recorded Crossref answers (tests/recorded/crossrefApi.js,
// sample data written by hand in the shape of the Crossref REST API
// documentation, not captured from the real service): check, discover, a
// first sync of every stream into a DuckDB warehouse (with one rate limit
// answer on the way), then a newly indexed work and a second, incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCrossrefApi, ORIGIN } = require('./recorded/crossrefApi');
const connector = require('../main');

const api = createCrossrefApi();

runRecordedApiSuite({
  name: 'Crossref',
  type: 'source-crossref',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { member_id: ' 7777 ', email: 'me@press.example', start_date: '2025-11-01' },
  badConfig: { member_id: '1' },
  badMessage: /Crossref has no member 1/,
  streams: ['works', 'member', 'prefixes'],
  first: { works: 2400, member: 1, prefixes: 2 },
  second: { works: 50, member: 1, prefixes: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/members/7777/works' && r.query.get('cursor') === 'DXF2000'), 'follows next-cursor');
    assert.equal(await n('SELECT count(*) AS n FROM raw.works'), 2401);
    const [w] = await warehouse("SELECT title, container_title, references_count FROM raw.works WHERE doi = '10.5555/rec.41'");
    assert.deepEqual({ ...w }, { title: 'Recorded article 41', container_title: 'Journal of Records', references_count: 1n });
    const [p] = await warehouse("SELECT member_id, public_references FROM raw.prefixes WHERE value = '10.5556'");
    assert.deepEqual({ ...p }, { member_id: 7777n, public_references: false });
  },
});
