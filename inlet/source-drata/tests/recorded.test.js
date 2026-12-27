'use strict';
// End to end against recorded Drata answers (tests/recorded/drataApi.js,
// sample data written by hand in the shape of Drata's public API v2
// reference, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new user and person, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDrataApi, ORIGIN } = require('./recorded/drataApi');
const connector = require('../main');

const api = createDrataApi();

runRecordedApiSuite({
  name: 'Drata',
  type: 'source-drata',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, region: 'eu' },
  badConfig: { api_key: 'wrong', region: 'eu' },
  badMessage: /Drata refused the API key \(Unauthorized\)/,
  streams: ['users', 'personnel', 'workspaces', 'controls'],
  first: { users: 510, personnel: 4, workspaces: 2, controls: 3 },
  // No incremental reads: every stream is read whole again, with the new user
  // and person.
  second: { users: 511, personnel: 5, workspaces: 2, controls: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/public/v2/users' && r.query.get('cursor')));
    assert.equal(await n('SELECT count(*) AS n FROM raw.controls'), 3);
    const [c] = await warehouse("SELECT code, json_extract_string(flags, '$.isReady') AS r, json_extract_string(framework_tags, '$[1]') AS f FROM raw.controls WHERE workspace_id = 1 AND id = 12");
    assert.deepEqual({ ...c }, { code: 'DCF-2', r: 'false', f: 'ISO27001' });
    const [p] = await warehouse('SELECT user_email AS e, employment_status AS s, separated_at IS NOT NULL AS gone FROM raw.personnel WHERE id = 1003');
    assert.deepEqual({ ...p }, { e: 'staff3@acme.example', s: 'FORMER_EMPLOYEE', gone: true });
  },
});
