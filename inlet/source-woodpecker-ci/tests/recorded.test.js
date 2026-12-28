'use strict';
// End to end against recorded Woodpecker CI answers (tests/recorded/woodpeckerApi.js,
// sample data written by hand in the shape of Woodpecker's API documentation,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a running pipeline, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createWoodpeckerApi, ORIGIN } = require('./recorded/woodpeckerApi');
const connector = require('../main');

const api = createWoodpeckerApi();

runRecordedApiSuite({
  name: 'Woodpecker CI',
  type: 'source-woodpecker-ci',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { server_url: `${ORIGIN}/`, token: ` ${api.key} `, start_date: '2025-06-01' },
  badConfig: { server_url: ORIGIN, token: 'wrong' },
  badMessage: /Woodpecker \(ci\.example\.com\) refused the token/,
  streams: ['repos', 'pipelines'],
  first: { repos: 4, pipelines: 160 },
  second: { repos: 4, pipelines: 26 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/repos/1/pipelines' && r.query.get('page') === '3'), 'pages with page');
    assert.ok(!requests.some((r) => r.path === '/api/repos/4/pipelines'), 'skips inactive repositories');
    const [p] = await warehouse('SELECT repo_id, status, finished_at, duration_seconds FROM raw.pipelines WHERE id = 999');
    assert.deepEqual({ repo_id: p.repo_id, status: p.status, finished_at: p.finished_at, d: p.duration_seconds }, { repo_id: 2n, status: 'running', finished_at: null, d: null });
    assert.equal(await n('SELECT duration_seconds AS n FROM raw.pipelines WHERE id = 1'), 240);
  },
});
