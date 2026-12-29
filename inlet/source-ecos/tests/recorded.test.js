'use strict';
// End to end against recorded ECOS Open API answers (tests/recorded/ecosApi.js,
// sample data written by hand in the shape of the ECOS Open API documentation,
// not captured from the real service): check, discover, a first sync of 1,234
// statistic tables in pages of 1,000, the key statistics and 1,500 days of a
// daily series and a monthly series into a DuckDB warehouse (a series with no
// data reads as none), then six new days and a second sync from the saved
// period.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createEcosApi, ORIGIN } = require('./recorded/ecosApi');
const connector = require('../main');

const start = Date.parse('2021-01-01T00:00:00Z');
const api = createEcosApi(start, 1500);

runRecordedApiSuite({
  name: 'ECOS',
  type: 'source-ecos',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: api.KEY, series: '722y001/D/0101000, 901Y009/M/0, 999Y999/A/1', start_date: '2021-01-01' },
  badConfig: { api_key: 'wrong', series: '722Y001/D/0101000' },
  badMessage: /authentication key is not valid/,
  streams: ['statistic_tables', 'key_statistics', 'observations'],
  first: { statistic_tables: 1234, key_statistics: 100, observations: 1500 + 50 },
  second: { statistic_tables: 1234, key_statistics: 100, observations: 7 + 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.includes('/StatisticSearch/TESTKEY/json/en/1001/2000/722Y001/D/20210101/')), 'reads in pages of 1,000 from the start day');
    assert.ok(requests.some((r) => r.path.includes('/901Y009/M/202101/')), 'monthly periods as YYYYMM');
    const [m] = await warehouse("SELECT period_start::VARCHAR AS d, time, data_value, weight FROM raw.observations WHERE stat_code = '901Y009' ORDER BY time DESC LIMIT 1");
    assert.deepEqual({ ...m }, { d: '2025-02-01', time: '202502', data_value: 114, weight: 1000 });
    const [n] = await warehouse("SELECT count(*)::INT AS n FROM raw.observations WHERE series = '722Y001/D/0101000'");
    assert.equal(n.n, 1506);
  },
});
