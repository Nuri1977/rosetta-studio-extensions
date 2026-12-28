'use strict';
// End to end against recorded OECD Data Explorer answers (tests/recorded/oecdApi.js,
// sample data written by hand in the shape of the OECD SDMX API
// documentation and SDMX-JSON 1.0, not captured from the real service):
// check, discover, a first sync of monthly prices of two countries, their
// code labels and the list of dataflows into a DuckDB warehouse, then a new
// month and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOecdApi, ORIGIN } = require('./recorded/oecdApi');
const connector = require('../main');

const api = createOecdApi(30);
const flow = 'OECD.SDD.TPS,DSD_PRICES@DF_PRICES_ALL,1.0';

runRecordedApiSuite({
  name: 'OECD Data Explorer',
  type: 'source-oecd',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { queries: `${flow}/USA+FRA.M.CPI`, start_period: '2023' },
  badConfig: { queries: `${flow}/XXX.M.CPI` },
  badMessage: /no data for .*XXX\.M\.CPI \(NoRecordsFound\)/,
  streams: ['observations', 'codes', 'dataflows'],
  first: { observations: 60, codes: 4, dataflows: 2 },
  second: { observations: 62, codes: 4, dataflows: 2 },
  after: async ({ warehouse }) => {
    const [o] = await warehouse("SELECT count(*)::INT AS n, count(value)::INT AS v, max(period) AS last FROM raw.observations WHERE series_key = 'FRA.M.CPI'");
    assert.deepEqual({ ...o }, { n: 31, v: 30, last: '2025-07' });
    const [one] = await warehouse("SELECT period_start::TEXT AS d, unit_measure, obs_status, dimensions->>'REF_AREA' AS area, dataflow FROM raw.observations WHERE series_key = 'USA.M.CPI' AND period = '2023-02'");
    assert.deepEqual({ ...one }, { d: '2023-02-01', unit_measure: 'PA', obs_status: 'A', area: 'USA', dataflow: flow });
    const [c] = await warehouse("SELECT label, dimension_name FROM raw.codes WHERE dimension = 'REF_AREA' AND code = 'FRA'");
    assert.deepEqual({ ...c }, { label: 'France', dimension_name: 'Reference area' });
    const [f] = await warehouse("SELECT query_prefix, is_final FROM raw.dataflows WHERE id = 'DSD_NAMAIN1@DF_QNA'");
    assert.deepEqual({ ...f }, { query_prefix: 'OECD.SDD.NAD,DSD_NAMAIN1@DF_QNA,1.1', is_final: true });
  },
});
