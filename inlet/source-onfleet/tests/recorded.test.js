'use strict';
// End to end against recorded Onfleet answers (tests/recorded/onfleetApi.js,
// sample data written by hand in the shape of Onfleet's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// task and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOnfleetApi, ORIGIN } = require('./recorded/onfleetApi');
const connector = require('../main');

const api = createOnfleetApi();

runRecordedApiSuite({
  name: 'Onfleet',
  type: 'source-onfleet',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, start_date: '2026-01-01' },
  badConfig: { api_key: 'wrong' },
  badMessage: /Onfleet refused the API key \(The API key provided is invalid\.\)/,
  streams: ['tasks', 'workers', 'teams', 'hubs'],
  first: { tasks: 70, workers: 1, teams: 1, hubs: 1 },
  // No incremental reads: every stream is read whole again, with the new task.
  second: { tasks: 71, workers: 1, teams: 1, hubs: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/tasks/all' && r.query.get('from') === String(Date.UTC(2026, 0, 1)) && r.query.get('lastId')));
    assert.equal(await n('SELECT count(*) AS n FROM raw.tasks WHERE state = 3 AND completion_success'), 1);
    const [t] = await warehouse(`SELECT worker, json_extract_string(destination_address, '$.city') AS c, epoch_ms(completion_time) = ${Date.UTC(2026, 0, 3)} AS d FROM raw.tasks WHERE short_id = 's1'`);
    assert.deepEqual({ ...t }, { worker: 'wk1', c: 'San Francisco', d: true });
    const [w] = await warehouse("SELECT on_duty AS d, json_extract_string(vehicle, '$.type') AS v, json_extract_string(teams, '$[0]') AS tm FROM raw.workers WHERE id = 'wk1'");
    assert.deepEqual({ ...w }, { d: true, v: 'CAR', tm: 'tm1' });
  },
});
