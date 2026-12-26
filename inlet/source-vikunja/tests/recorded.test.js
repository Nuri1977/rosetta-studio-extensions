'use strict';
// End to end against recorded Vikunja answers (tests/recorded/vikunjaApi.js,
// sample data written by hand in the shape of Vikunja's API reference, not
// captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new task and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createVikunjaApi, ORIGIN } = require('./recorded/vikunjaApi');
const connector = require('../main');

const api = createVikunjaApi();

runRecordedApiSuite({
  name: 'Vikunja',
  type: 'source-vikunja',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ` ${ORIGIN}/ `, token: ' tk_recorded ' },
  badConfig: { url: ORIGIN, token: 'tk_wrong' },
  badMessage: /Vikunja refused the API token \(missing, malformed, expired or otherwise invalid token provided\)/,
  streams: ['projects', 'tasks', 'labels', 'teams'],
  first: { projects: 3, tasks: 120, labels: 1, teams: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { projects: 3, tasks: 121, labels: 1, teams: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/tasks/all' && r.query.get('page') === '3'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.projects WHERE is_archived'), 1);
    const [t] = await warehouse('SELECT done AS d, project_id::INTEGER AS p, json_extract_string(labels, \'$[0].title\') AS l FROM raw.tasks WHERE id = 4');
    assert.deepEqual(t, { d: true, p: 1, l: 'errand' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.tasks WHERE done'), 41);
  },
});
