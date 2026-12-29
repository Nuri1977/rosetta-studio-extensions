'use strict';
// End to end against recorded Grid Status answers
// (tests/recorded/gridstatusApi.js, sample data written by hand in the shape
// of the Grid Status API documentation, not captured from the real service):
// check, discover, a first sync of the dataset list and 30 days of hourly rows
// of a fuel mix and of prices at two locations, in pages of 1,000 into a
// DuckDB warehouse, then five new hours and a second sync from the saved hour.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGridstatusApi, ORIGIN } = require('./recorded/gridstatusApi');
const connector = require('../main');

const D = 86400000;
const start = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`) - 40 * D;
const api = createGridstatusApi(start, 720);

runRecordedApiSuite({
  name: 'Grid Status',
  type: 'source-gridstatus',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: api.KEY, datasets: 'ERCOT_fuel_mix, pjm_lmp', start_date: new Date(start).toISOString().slice(0, 10) },
  badConfig: { api_key: 'wrong', datasets: 'ercot_fuel_mix' },
  badMessage: /Invalid API key/,
  streams: ['datasets', 'rows'],
  first: { datasets: 2, rows: 720 + 1440 },
  second: { datasets: 2, rows: 6 + 12 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/datasets/pjm_lmp/query' && r.query.get('cursor') === '1000'), 'reads in pages with the cursor');
    const [c] = await warehouse("SELECT count(*)::INT AS n, count(DISTINCT row_key)::INT AS k FROM raw.rows WHERE dataset = 'pjm_lmp'");
    assert.deepEqual({ ...c }, { n: 1450, k: 2 });
    const [f] = await warehouse("SELECT values->>'$.nuclear' AS n, row_key FROM raw.rows WHERE dataset = 'ercot_fuel_mix' LIMIT 1");
    assert.deepEqual({ ...f }, { n: '5000', row_key: '' });
  },
});
