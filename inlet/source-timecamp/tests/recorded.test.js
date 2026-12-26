'use strict';
// End to end against recorded TimeCamp answers (tests/recorded/timecampApi.js,
// sample data written by hand in the shape of TimeCamp's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// time entry and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTimeCampApi, ORIGIN } = require('./recorded/timecampApi');
const connector = require('../main');

const api = createTimeCampApi();

runRecordedApiSuite({
  name: 'TimeCamp',
  type: 'source-timecamp',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.key} `, lookback_days: 3 },
  badConfig: { api_token: 'wrong' },
  badMessage: /TimeCamp refused the API token \(You are not logged in\)/,
  streams: ['entries', 'tasks', 'users'],
  first: { entries: 100, tasks: 2, users: 1 },
  // Entries from three days before the newest one read (the last four days
  // of entries again, and the new one); tasks and users whole.
  second: { entries: 5, tasks: 2, users: 1 },
  after: async ({ n, warehouse }) => {
    assert.equal(await n('SELECT count(*) AS n FROM raw.entries'), 101);
    const [e] = await warehouse("SELECT duration AS d, task_name AS t, billable AS b, json_extract_string(tags, '$[0].tagName') AS g FROM raw.entries WHERE id = 5000");
    assert.deepEqual({ ...e }, { d: 3600n, t: 'Website', b: false, g: 'design' });
    const [t] = await warehouse('SELECT name AS n, parent_id AS p, level AS l FROM raw.tasks WHERE task_id = 12');
    assert.deepEqual({ ...t }, { n: 'Website', p: 11n, l: 2n });
  },
});
