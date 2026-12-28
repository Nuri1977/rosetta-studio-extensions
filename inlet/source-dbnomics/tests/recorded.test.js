'use strict';
// End to end against recorded DBnomics answers (tests/recorded/dbnomicsApi.js,
// sample data written by hand in the shape of the DBnomics API v22
// documentation, not captured from the real service): check, discover, a
// first sync of the providers, the datasets of two providers in pages of
// 100, two series and their yearly observations from 2000 into a DuckDB
// warehouse, then a new year and a second sync that reads the last 400 days
// again.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDbnomicsApi, ORIGIN } = require('./recorded/dbnomicsApi');
const connector = require('../main');

const api = createDbnomicsApi();

runRecordedApiSuite({
  name: 'DBnomics',
  type: 'source-dbnomics',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { series: 'IMF/CPI/A.FR.PCPIEC_WT, AMECO/ZUTN/EA19.1.0.0.0.ZUTN', providers: 'IMF,ECB', start_date: '2000-01-01' },
  badConfig: { series: 'IMF/CPI/NOPE' },
  badMessage: /Series IMF\/CPI\/NOPE not found/,
  streams: ['providers', 'datasets', 'series', 'observations'],
  first: { providers: 3, datasets: 270, series: 2, observations: 2 * 25 },
  second: { providers: 3, datasets: 270, series: 2, observations: 2 * 3 },
  after: async ({ warehouse, requests }) => {
    assert.equal(requests.filter((r) => r.path === '/v22/datasets/IMF').length, 6, 'reads datasets in pages of 100, on both syncs');
    const [o] = await warehouse("SELECT count(*)::INT AS n, max(period) AS p FROM raw.observations WHERE series_id = 'AMECO/ZUTN/EA19.1.0.0.0.ZUTN'");
    assert.deepEqual({ ...o }, { n: 26, p: '2025' });
    const [s] = await warehouse("SELECT frequency, dimensions->>'$.REF_AREA' AS area FROM raw.series WHERE series_code = 'A.FR.PCPIEC_WT'");
    assert.deepEqual({ ...s }, { frequency: 'annual', area: 'FR' });
  },
});
