'use strict';
// End to end against recorded ECB Data Portal answers
// (tests/recorded/ecbApi.js, sample data written by hand in the shape of the
// ECB Data Portal API documentation and SDMX-JSON, not captured from the
// real service): check, discover, a first sync of two daily exchange rates
// (one key with +) and a monthly inflation series from a start period into a
// DuckDB warehouse, then a new day and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createEcbApi, ORIGIN } = require('./recorded/ecbApi');
const connector = require('../main');

const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createEcbApi(today);

runRecordedApiSuite({
  name: 'ECB Data Portal',
  type: 'source-ecb',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { series: 'EXR/D.USD+GBP.EUR.SP00.A, ICP/M.U2.N.000000.4.ANR', start_period: '2025-07' },
  badConfig: { series: 'EXR/D.XXX.EUR.SP00.A' },
  badMessage: /no data for EXR\/D\.XXX/,
  streams: ['observations', 'series'],
  first: { observations: 2 * 30 + 18, series: 3 },
  second: { observations: 2 * 31 + 18, series: 3 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/service/data/EXR/D.USD+GBP.EUR.SP00.A' && r.query.get('startPeriod') === '2025-07'), 'asks for both rates in one request from the start period');
    const [s] = await warehouse("SELECT title, unit, decimals, observations, first_period, dimensions FROM raw.series WHERE series_key = 'EXR.D.GBP.EUR.SP00.A'");
    assert.deepEqual([s.title, s.unit, Number(s.decimals), Number(s.observations)], ['GBP/Euro', 'GBP', 4, 31]);
    assert.equal(JSON.parse(s.dimensions).CURRENCY, 'GBP');
    const [o] = await warehouse("SELECT value, obs_status, period_start::VARCHAR AS d FROM raw.observations WHERE series_key = 'ICP.M.U2.N.000000.4.ANR' AND period = '2025-08'");
    assert.deepEqual({ ...o }, { value: 2.401, obs_status: 'A', d: '2025-08-01' });
  },
});
