'use strict';
// End to end against recorded AppVeyor answers (tests/recorded/appveyorApi.js,
// sample data written by hand in the shape of AppVeyor's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new build and an incremental sync that stops paging at the saved cursor.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAppveyorApi, ORIGIN } = require('./recorded/appveyorApi');
const connector = require('../main');

const api = createAppveyorApi();

runRecordedApiSuite({
  name: 'AppVeyor',
  type: 'source-appveyor',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} `, account_name: ' acme ', server_url: `${ORIGIN}/api/` },
  badConfig: { api_token: 'wrong', account_name: 'acme', server_url: ORIGIN },
  badMessage: /AppVeyor refused the API token \(Authorization required\)/,
  streams: ['projects', 'builds'],
  first: { projects: 2, builds: 231 },
  // The new build, and the builds of the last day before the saved cursor.
  second: { projects: 2, builds: 26 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/account/acme/projects/acme/web/history' && r.query.get('startBuildId') === '1130'));
    const [b] = await warehouse('SELECT status, CAST(project_id AS INTEGER) AS p FROM raw.builds WHERE build_id = 2000');
    assert.deepEqual(b, { status: 'running', p: 11 });
    assert.equal(await n('SELECT count(*) AS n FROM raw.builds'), 232);
  },
});
