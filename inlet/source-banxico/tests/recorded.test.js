'use strict';
// End to end against recorded Banco de México SIE answers
// (tests/recorded/banxicoApi.js, sample data written by hand in the shape of
// the SIE API documentation, not captured from the real service): check,
// discover, a first sync of series metadata, 120 days of observations of three
// series and their latest values into a DuckDB warehouse, then four new days
// and a second sync that reads only from the saved day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBanxicoApi, ORIGIN } = require('./recorded/banxicoApi');
const connector = require('../main');

const D = 86400000;
const start = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`) - 130 * D;
const api = createBanxicoApi(start, 120);

runRecordedApiSuite({
  name: 'Banxico',
  type: 'source-banxico',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token: api.TOKEN, series: 'sf43718, SF61745,SF1', start_date: new Date(start).toISOString().slice(0, 10) },
  badConfig: { token: 'wrong', series: 'SF43718' },
  badMessage: /Token inválido/,
  streams: ['series', 'observations', 'latest_observations'],
  first: { series: 3, observations: 360, latest_observations: 3 },
  second: { series: 3, observations: 15, latest_observations: 3 },
  after: async ({ warehouse }) => {
    const [c] = await warehouse("SELECT count(*)::INT AS n, count(value)::INT AS v FROM raw.observations WHERE series_id = 'SF1'");
    assert.equal(c.n, 124);
    assert.ok(c.v < c.n && c.v > 100, 'N/E reads as empty');
    const [b] = await warehouse("SELECT max(value) AS v FROM raw.observations WHERE series_id = 'SF1'");
    assert.ok(b.v > 2345678 && b.v < 2345679, 'thousands commas read');
    const [s] = await warehouse("SELECT start_date::VARCHAR AS d, unit FROM raw.series WHERE series_id = 'SF61745'");
    assert.deepEqual({ ...s }, { d: '1991-01-01', unit: 'Porcentajes' });
  },
});
