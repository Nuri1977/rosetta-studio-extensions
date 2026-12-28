'use strict';
// End to end against recorded Riksbank SWEA answers
// (tests/recorded/riksbankApi.js, sample data written by hand in the shape of
// the SWEA API documentation, not captured from the real service): check,
// discover, a first sync of the series list, 200 days of banking-day
// observations of two series and their latest values into a DuckDB
// warehouse, then a week more and a second sync that starts at the last
// saved day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRiksbankApi, ORIGIN } = require('./recorded/riksbankApi');
const connector = require('../main');

const D = 86400000;
const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`) - 8 * D;
const api = createRiksbankApi(today);
const start = today - 199 * D;
const count = (a, b) => { let n = 0; for (let t = a; t <= b; t += D) if (api.banking(t)) n += 1; return n; };
let lastDay = today; while (!api.banking(lastDay)) lastDay -= D;

runRecordedApiSuite({
  name: 'Sveriges Riksbank',
  type: 'source-riksbank',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { series: 'secbrepoeff, SEKEURPMI', start_date: new Date(start).toISOString().slice(0, 10) },
  badConfig: { series: 'NOPE' },
  badMessage: /Series NOPE not found/,
  streams: ['series', 'observations', 'latest_observations'],
  first: { series: 4, observations: 2 * count(start, today), latest_observations: 2 },
  second: { series: 4, observations: 2 * count(lastDay, today + 7 * D), latest_observations: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.startsWith('/swea/v1/Observations/SEKEURPMI/')), 'reads observations by series');
    const [o] = await warehouse("SELECT count(*)::INT AS n, count(DISTINCT date)::INT AS d FROM raw.observations WHERE series_id = 'SEKEURPMI'");
    assert.equal(o.n, count(start, today + 7 * D));
    const [s] = await warehouse("SELECT short_description, series_closed, observation_min_date::TEXT AS d FROM raw.series WHERE series_id = 'SECBDISCOUNT'");
    assert.deepEqual({ ...s }, { short_description: 'BDI/SEK', series_closed: true, d: '1994-06-01' });
  },
});
