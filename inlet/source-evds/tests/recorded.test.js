'use strict';
// End to end against recorded EVDS answers (tests/recorded/evdsApi.js, sample
// data written by hand in the shape of the EVDS web service documentation, not
// captured from the real service): check, discover, a first sync of the
// categories, three series' metadata and their observations (two daily, one
// monthly) into a DuckDB warehouse, then three new days and a second sync that
// reads only from the saved period.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createEvdsApi, ORIGIN } = require('./recorded/evdsApi');
const connector = require('../main');

const start = Date.parse('2024-01-01T00:00:00Z');
const api = createEvdsApi(start, 91);

runRecordedApiSuite({
  name: 'EVDS',
  type: 'source-evds',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: api.KEY, series: 'tp.dk.usd.a.ytl, TP.DK.EUR.A.YTL,TP.TUFE1YI.T1', start_date: '2024-01-01' },
  badConfig: { api_key: 'wrong', series: 'TP.DK.USD.A.YTL' },
  badMessage: /Invalid API key/,
  streams: ['categories', 'series', 'observations'],
  first: { categories: 2, series: 3, observations: 91 + 91 + 3 },
  second: { categories: 2, series: 3, observations: 4 + 4 + 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.includes('/series=TP.DK.USD.A.YTL&startDate=01-01-2024&endDate=')), 'dates as dd-mm-yyyy in the path');
    const [c] = await warehouse("SELECT count(*)::INT AS n, count(value)::INT AS v FROM raw.observations WHERE series_code = 'TP.DK.USD.A.YTL'");
    assert.equal(c.n, 94);
    assert.ok(c.v < c.n, 'weekends read as empty');
    const [m] = await warehouse("SELECT date::VARCHAR AS d, period, value FROM raw.observations WHERE series_code = 'TP.TUFE1YI.T1' ORDER BY date DESC LIMIT 1");
    assert.deepEqual({ ...m }, { d: '2024-04-01', period: '2024-4', value: 2003 });
  },
});
