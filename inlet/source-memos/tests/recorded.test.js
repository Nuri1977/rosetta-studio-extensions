'use strict';
// End to end against recorded Memos answers (tests/recorded/memosApi.js,
// sample data written by hand in the shape of Memos' API documentation, not
// captured from a real server): check, discover, a first sync of both streams
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// and an archived memo and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMemosApi, ORIGIN } = require('./recorded/memosApi');
const connector = require('../main');

const api = createMemosApi();

runRecordedApiSuite({
  name: 'Memos',
  type: 'source-memos',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ' https://memos.example.com/api/v1/ ', access_token: ` ${api.key} ` },
  badConfig: { url: ORIGIN, access_token: 'wrong' },
  badMessage: /Memos refused the access token \(unauthenticated\)/,
  streams: ['memos', 'users'],
  first: { memos: 421, users: 1 },
  // Both are read whole again: normal and archived memos, with the new one.
  second: { memos: 422, users: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/memos' && r.query.get('pageToken') === '400'));
    assert.ok(requests.some((r) => r.path === '/api/v1/memos' && r.query.get('state') === 'ARCHIVED'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.memos WHERE state = 'ARCHIVED'"), 2);
    const [m] = await warehouse("SELECT visibility AS v, pinned AS p, json_extract_string(tags, '$[0]') AS t FROM raw.memos WHERE name = 'memos/m1'");
    assert.deepEqual({ ...m }, { v: 'PUBLIC', p: true, t: 'idea' });
  },
});
