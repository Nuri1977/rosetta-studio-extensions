'use strict';
// End to end against recorded Kestra answers (tests/recorded/kestraApi.js,
// sample data written by hand in the shape of Kestra's API reference, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one busy answer on the way), then a new
// execution and flow and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKestraApi, ORIGIN } = require('./recorded/kestraApi');
const connector = require('../main');

const api = createKestraApi();

runRecordedApiSuite({
  name: 'Kestra',
  type: 'source-kestra',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/v1/`, tenant: ' main ', username: ` ${api.user} `, password: api.pass },
  badConfig: { url: ORIGIN, username: api.user, password: 'wrong' },
  badMessage: /Kestra refused the sign-in/,
  streams: ['flows', 'executions', 'triggers', 'namespaces'],
  first: { flows: 2, executions: 3, triggers: 1, namespaces: 2 },
  // Executions from the newest start seen (22 Dec, read again) on.
  second: { flows: 3, executions: 2, triggers: 1, namespaces: 3 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT id, state, flow_id FROM raw.executions ORDER BY start_date');
    assert.deepEqual(rows.map((r) => r.state), ['SUCCESS', 'FAILED', 'SUCCESS', 'RUNNING']);
    const [t] = await warehouse('SELECT type, next_execution_date FROM raw.triggers');
    assert.equal(t.type, 'io.kestra.plugin.core.trigger.Schedule');
  },
});
