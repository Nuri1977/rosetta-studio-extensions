'use strict';
// End to end against recorded Retool answers (tests/recorded/retoolApi.js,
// sample data written by hand in the shape of the Retool API documentation,
// not captured from a real organization): check, discover, a first sync of
// every stream into a DuckDB warehouse (with one rate limit answer on the
// way), then a new user and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRetoolApi, ORIGIN } = require('./recorded/retoolApi');
const connector = require('../main');

const api = createRetoolApi();

runRecordedApiSuite({
  name: 'Retool',
  type: 'source-retool',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { domain: ' https://Acme.retool.com/apps ', api_token: ` ${api.key} ` },
  badConfig: { domain: 'acme.retool.com', api_token: 'wrong' },
  badMessage: /Retool refused the API token \(Unauthorized: invalid API token\)/,
  streams: ['users', 'groups', 'apps', 'folders'],
  first: { users: 105, groups: 2, apps: 3, folders: 2 },
  // No incremental reads: every stream is read whole again, with the new user.
  second: { users: 106, groups: 2, apps: 3, folders: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/users' && r.query.get('next_token') === 'tok_100'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE user_type = 'mobile'"), 10);
    const [g] = await warehouse("SELECT universal_app_access AS a, landing_page_app_id AS l, audit_log_access AS au FROM raw.groups WHERE id = 2");
    assert.deepEqual({ ...g }, { a: 'use', l: 'app_1', au: false });
    const [a] = await warehouse("SELECT folder_id AS f, protected AS p FROM raw.apps WHERE id = 'app_2'");
    assert.deepEqual({ ...a }, { f: 'folder_1', p: true });
    assert.equal(await n("SELECT count(*) AS n FROM raw.folders WHERE parent_folder_id = 'folder_1'"), 1);
  },
});
