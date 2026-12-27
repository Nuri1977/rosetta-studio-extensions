'use strict';
// End to end against recorded Overseerr answers (tests/recorded/overseerrApi.js,
// sample data written by hand in the shape of Overseerr's API documentation,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new request and user, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOverseerrApi, ORIGIN } = require('./recorded/overseerrApi');
const connector = require('../main');

const api = createOverseerrApi();

runRecordedApiSuite({
  name: 'Overseerr',
  type: 'source-overseerr',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /Overseerr refused the API key \(You do not have permission/,
  streams: ['requests', 'users', 'media', 'issues'],
  first: { requests: 101, users: 3, media: 5, issues: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { requests: 102, users: 4, media: 5, issues: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/request' && r.query.get('skip') === '100'));
    const [r] = await warehouse('SELECT type, is4k, media_tmdb_id::INTEGER AS tmdb, requested_by_id::INTEGER AS by FROM raw.requests WHERE id = 3');
    assert.deepEqual(r, { type: 'movie', is4k: true, tmdb: 503, by: 1 });
  },
});
