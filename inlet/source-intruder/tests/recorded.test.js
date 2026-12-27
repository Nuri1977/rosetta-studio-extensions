'use strict';
// End to end against recorded Intruder answers (tests/recorded/intruderApi.js,
// sample data written by hand in the shape of Intruder's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one busy answer on the way), then a new scan
// and occurrence and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createIntruderApi, ORIGIN } = require('./recorded/intruderApi');
const connector = require('../main');

const api = createIntruderApi();

runRecordedApiSuite({
  name: 'Intruder',
  type: 'source-intruder',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Intruder refused the API token/,
  streams: ['targets', 'scans', 'issues', 'occurrences'],
  first: { targets: 3, scans: 1, issues: 2, occurrences: 3 },
  second: { targets: 3, scans: 2, issues: 2, occurrences: 4 },
  after: async ({ warehouse }) => {
    const rows = await warehouse('SELECT issue_id::INTEGER AS issue, count(*)::INTEGER AS n FROM raw.occurrences GROUP BY 1 ORDER BY 1');
    assert.deepEqual(rows, [{ issue: 9001, n: 2 }, { issue: 9002, n: 2 }]);
    const [t] = await warehouse('SELECT tags FROM raw.targets WHERE id = 3');
    assert.deepEqual(JSON.parse(t.tags), ['prod', 'api']);
  },
});
