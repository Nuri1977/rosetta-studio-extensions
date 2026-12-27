'use strict';
// End to end against recorded GoCD answers (tests/recorded/gocdApi.js, sample
// data written by hand in the shape of GoCD's API reference, not captured
// from a real server): check, discover, a first sync of every stream into a
// DuckDB warehouse (three pages of one pipeline's history, with one 503 answer
// on the way), then a new run and an agent back in contact, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGocdApi, ORIGIN } = require('./recorded/gocdApi');
const connector = require('../main');

const api = createGocdApi();

runRecordedApiSuite({
  name: 'GoCD',
  type: 'source-gocd',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/go/`, token: ` ${api.key} ` },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /GoCD refused the token \(You are not authenticated!\)/,
  streams: ['agents', 'pipelines', 'pipeline_runs', 'environments', 'users'],
  first: { agents: 2, pipelines: 2, pipeline_runs: 234, environments: 1, users: 2 },
  // Every stream is read whole each time.
  second: { agents: 2, pipelines: 2, pipeline_runs: 235, environments: 1, users: 2 },
  after: async ({ warehouse, n }) => {
    const [r] = await warehouse("SELECT label, approver, trigger_forced AS forced, stages->0->>'result' AS result, scheduled_date FROM raw.pipeline_runs WHERE name = 'build' AND counter = 1");
    assert.deepEqual({ ...r, scheduled_date: new Date(r.scheduled_date).toISOString() }, { label: '1', approver: 'ana', forced: true, result: 'Passed', scheduled_date: new Date(1795000060000).toISOString() });
    assert.equal(await n("SELECT count(*) AS n FROM raw.pipelines WHERE \"group\" = 'core'"), 2);
    assert.equal(await n("SELECT count(*) AS n FROM raw.agents WHERE agent_state = 'Idle'"), 2);
  },
});
