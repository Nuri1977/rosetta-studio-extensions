'use strict';
// End to end against recorded MeisterTask answers (tests/recorded/meistertaskApi.js,
// sample data written by hand in the shape of MeisterTask's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new and an edited task and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMeisterTaskApi, ORIGIN } = require('./recorded/meistertaskApi');
const connector = require('../main');

const api = createMeisterTaskApi();

runRecordedApiSuite({
  name: 'MeisterTask',
  type: 'source-meistertask',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_token: ` ${api.token} ` },
  badConfig: { access_token: 'wrong' },
  badMessage: /MeisterTask refused the access token \(Invalid access token\)/,
  streams: ['projects', 'sections', 'labels', 'persons', 'tasks'],
  first: { projects: 3, sections: 9, labels: 1, persons: 2, tasks: 175 },
  second: { projects: 3, sections: 9, labels: 1, persons: 2, tasks: 176 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/tasks' && r.query.get('page') === '4' && r.query.get('items_per_page') === '50' && r.query.get('status') === 'all'), 'pages through tasks of every status');
    const [t] = await warehouse('SELECT status::INT AS s, section_name AS c, tracked_time::INT AS tt FROM raw.tasks WHERE id = 5006');
    assert.deepEqual({ ...t }, { s: 2, c: 'Open', tt: 180 });
    assert.equal(await n('SELECT count(*) AS n FROM raw.projects WHERE status = 4'), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.tasks WHERE due IS NOT NULL'), 18);
  },
});
