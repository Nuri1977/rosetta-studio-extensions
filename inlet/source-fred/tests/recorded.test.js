'use strict';
// End to end against recorded FRED answers (tests/recorded/fredApi.js, sample
// data written by hand in the shape of the FRED API documentation, not captured
// from the real API): check, discover, a first sync of every stream for two
// series into a DuckDB warehouse (with one rate limit answer on the way), then
// a new month and a second sync that starts from the saved date less the look
// back.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFredApi, ORIGIN, KEY } = require('./recorded/fredApi');
const connector = require('../main');

const api = createFredApi();

runRecordedApiSuite({
  name: 'FRED',
  type: 'source-fred',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${KEY} `, series_ids: 'unrate, GDP', start_date: '2020-01-01', lookback_days: 0 },
  badConfig: { api_key: 'wrong', series_ids: 'GDP' },
  badMessage: /FRED refused the request/,
  streams: ['series', 'observations', 'releases'],
  first: { series: 2, observations: 15, releases: 2 },
  second: { series: 2, observations: 2, releases: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/fred/series/observations' && r.query.get('observation_start') === '2020-01-01'), 'starts at the start date');
    const [o] = await warehouse("SELECT count(*)::INT AS n, max(date)::VARCHAR AS d FROM raw.observations WHERE series_id = 'UNRATE'");
    assert.deepEqual({ ...o }, { n: 13, d: '2021-01-01' });
    const [g] = await warehouse("SELECT count(*)::INT AS n FROM raw.observations WHERE series_id = 'GDP' AND value IS NULL");
    assert.deepEqual({ ...g }, { n: 1 });
    const [s] = await warehouse("SELECT last_updated::VARCHAR AS u FROM raw.series WHERE id = 'GDP'");
    assert.deepEqual({ ...s }, { u: '2026-12-05 13:47:02+00' });
  },
});
