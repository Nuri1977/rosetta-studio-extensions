'use strict';
// End to end against recorded Vidyard answers (tests/recorded/vidyardApi.js,
// sample data written by hand in the shape of Vidyard's Dashboard API
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new video and a finished one, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createVidyardApi, ORIGIN } = require('./recorded/vidyardApi');
const connector = require('../main');

const api = createVidyardApi();

runRecordedApiSuite({
  name: 'Vidyard',
  type: 'source-vidyard',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { auth_token: ` ${api.token} ` },
  badConfig: { auth_token: 'wrong' },
  badMessage: /Vidyard refused the API token \(Invalid auth token\)/,
  streams: ['videos', 'players'],
  first: { videos: 470, players: 205 },
  second: { videos: 471, players: 205 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/dashboard/v1/videos' && r.query.get('page') === '3'), 'pages with page and per_page');
    const [v] = await warehouse('SELECT status, uuid FROM raw.videos WHERE id = 880023');
    assert.deepEqual({ ...v }, { status: 'ready', uuid: 'vYd23uuidAbc' });
  },
});
