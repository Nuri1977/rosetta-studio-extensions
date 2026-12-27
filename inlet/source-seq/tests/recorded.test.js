'use strict';
// End to end against recorded Seq answers (tests/recorded/seqApi.js, sample
// data written by hand in the shape of Seq's HTTP API documentation, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one busy answer on the way), then new events
// and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSeqApi, ORIGIN } = require('./recorded/seqApi');
const connector = require('../main');

const api = createSeqApi();

runRecordedApiSuite({
  name: 'Seq',
  type: 'source-seq',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /Seq refused the API key/,
  streams: ['events', 'signals', 'sql_queries', 'dashboards', 'alerts', 'users'],
  first: { events: 3, signals: 1, sql_queries: 1, dashboards: 1, alerts: 1, users: 1 },
  // Events from the newest one seen (10:10, read again) on.
  second: { events: 3, signals: 1, sql_queries: 1, dashboards: 1, alerts: 1, users: 1 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT message, exception FROM raw.events WHERE level = 'Error' ORDER BY timestamp");
    assert.deepEqual(rows.map((r) => r.message), ['Payment failed', 'Disk full']);
    const [n] = await warehouse('SELECT count(*)::INTEGER AS n FROM raw.events');
    assert.deepEqual(n, { n: 5 });
  },
});
