'use strict';
// End to end against recorded Streak answers (tests/recorded/streakApi.js,
// sample data written by hand in the shape of Streak's API documentation, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new task and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createStreakApi, ORIGIN } = require('./recorded/streakApi');
const connector = require('../main');

const api = createStreakApi();

runRecordedApiSuite({
  name: 'Streak',
  type: 'source-streak',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.token} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Streak refused the API key \(Authentication failed\)/,
  streams: ['pipelines', 'boxes', 'tasks', 'teams'],
  first: { pipelines: 2, boxes: 131, tasks: 3, teams: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { pipelines: 2, boxes: 131, tasks: 4, teams: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/pipelines/pl1/boxes' && r.query.get('page') === '1'));
    assert.ok(!requests.some((r) => r.path === '/api/v1/pipelines/pl1/boxes' && r.query.get('page') === '2'));
    const [b] = await warehouse("SELECT pipeline_key AS p, stage_key AS s, fields->>'1001' AS v FROM raw.boxes WHERE key = 'pl1-b3'");
    assert.deepEqual(b, { p: 'pl1', s: '5002', v: '300' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.tasks WHERE status = 'DONE'"), 1);
  },
});
