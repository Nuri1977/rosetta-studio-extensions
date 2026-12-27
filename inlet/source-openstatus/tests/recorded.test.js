'use strict';
// End to end against recorded OpenStatus answers
// (tests/recorded/openstatusApi.js, sample data written by hand in the shape of
// OpenStatus's API reference, not captured from a real workspace): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one rate
// limit answer on the way), then a new monitor and incident and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOpenstatusApi, ORIGIN } = require('./recorded/openstatusApi');
const connector = require('../main');

const api = createOpenstatusApi();

runRecordedApiSuite({
  name: 'OpenStatus',
  type: 'source-openstatus',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, url: `${ORIGIN}/v1/` },
  badConfig: { api_key: 'wrong' },
  badMessage: /OpenStatus refused the API key/,
  streams: ['monitors', 'incidents', 'status_pages', 'status_reports', 'notifications'],
  first: { monitors: 2, incidents: 1, status_pages: 1, status_reports: 1, notifications: 1 },
  // Every stream is read whole each time.
  second: { monitors: 3, incidents: 2, status_pages: 1, status_reports: 1, notifications: 1 },
  after: async ({ warehouse }) => {
    const [i] = await warehouse("SELECT m.name, strftime(i.resolved_at, '%Y-%m-%dT%H:%M:%S') AS t FROM raw.incidents i JOIN raw.monitors m ON m.id = i.monitor_id WHERE i.id = 31");
    assert.deepEqual(i, { name: 'web', t: '2026-12-20T10:00:00' });
    const cols = await warehouse("SELECT column_name FROM information_schema.columns WHERE table_schema = 'raw' AND table_name = 'monitors' AND column_name = 'headers'");
    assert.deepEqual(cols, []);
  },
});
