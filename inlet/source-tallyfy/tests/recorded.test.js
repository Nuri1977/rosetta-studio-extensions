'use strict';
// End to end against recorded Tallyfy answers (tests/recorded/tallyfyApi.js,
// sample data written by hand in the shape of Tallyfy's REST API
// documentation, not captured from a real organization): check, discover, a
// first sync of every stream into a DuckDB warehouse (with one rate limit
// answer on the way), then a new and a completed process, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTallyfyApi, ORIGIN } = require('./recorded/tallyfyApi');
const connector = require('../main');

const api = createTallyfyApi();

runRecordedApiSuite({
  name: 'Tallyfy',
  type: 'source-tallyfy',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { organization_id: ` ${api.org} `, token: ` ${api.token} ` },
  badConfig: { organization_id: api.org, token: 'wrong' },
  badMessage: /Tallyfy refused the access token \(Unauthenticated\.\)/,
  streams: ['templates', 'processes', 'process_tasks', 'members'],
  first: { templates: 3, processes: 105, process_tasks: 210, members: 3 },
  second: { templates: 3, processes: 106, process_tasks: 212, members: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/runs') && r.query.get('page') === '2'), 'pages with page');
    const [r] = await warehouse("SELECT status, tasks_done AS d, percent_done AS p FROM raw.processes WHERE id = 'run1'");
    assert.deepEqual({ ...r }, { status: 'complete', d: 1n, p: 25 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.process_tasks WHERE status = 'completed'"), 106);
  },
});
