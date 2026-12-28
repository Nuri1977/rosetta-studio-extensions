'use strict';
// End to end against recorded Status.io answers (tests/recorded/statusIoApi.js,
// sample data written by hand in the shape of Status.io's API documentation,
// not captured from a real status page): check, discover, a first sync of
// every stream into a DuckDB warehouse (with one rate limit answer on the
// way), then a resolved and a new incident and a started maintenance, and a
// second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createStatusIoApi, ORIGIN } = require('./recorded/statusIoApi');
const connector = require('../main');

const api = createStatusIoApi();

runRecordedApiSuite({
  name: 'Status.io',
  type: 'source-status-io',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_id: ` ${api.id} `, api_key: ` ${api.key} `, statuspage_id: ` ${api.page} ` },
  badConfig: { api_id: api.id, api_key: 'wrong', statuspage_id: api.page },
  badMessage: /Status\.io refused the API ID and key \(Unauthorized\)/,
  streams: ['components', 'incidents', 'maintenances'],
  first: { components: 9, incidents: 40, maintenances: 5 },
  second: { components: 9, incidents: 41, maintenances: 5 },
  after: async ({ n, warehouse }) => {
    const [i] = await warehouse("SELECT list, current_state, datetime_closed IS NOT NULL AS closed FROM raw.incidents WHERE _id = 'inc1'");
    assert.deepEqual({ ...i }, { list: 'resolved_incidents', current_state: 300n, closed: true });
    const [m] = await warehouse("SELECT list FROM raw.maintenances WHERE _id = 'mnt1'");
    assert.equal(m.list, 'active_maintenances');
    assert.equal(await n("SELECT count(*) AS n FROM raw.incidents WHERE list = 'active_incidents'"), 1);
  },
});
