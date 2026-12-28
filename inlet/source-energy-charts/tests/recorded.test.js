'use strict';
// End to end against recorded Energy-Charts answers (tests/recorded/energy-chartsApi.js,
// sample data written by hand in the shape of the Energy-Charts API
// documentation, not captured from the real service): check, discover, a
// first sync of 20 days of hourly generation in weekly windows, prices of two
// zones and yearly capacity into a DuckDB warehouse, then one new day and a
// second sync that reads from a day before the last saved hour.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createEnergyApi, ORIGIN } = require('./recorded/energy-chartsApi');
const connector = require('../main');

const today = Math.floor(Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`) / 1000) - 86400;
const api = createEnergyApi(today);
const startDay = new Date((today - 20 * 86400) * 1000).toISOString().slice(0, 10);
const hours = 20 * 24 + 1;

runRecordedApiSuite({
  name: 'Energy-Charts',
  type: 'source-energy-charts',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { country: 'DE', bidding_zones: 'de-lu, FR', start_date: startDay },
  badConfig: { country: 'xx' },
  badMessage: /No data for country xx/,
  streams: ['public_power', 'day_ahead_prices', 'installed_power'],
  first: { public_power: 1326, day_ahead_prices: 2 * hours, installed_power: 8 }, // windows share their edge hours
  second: { public_power: 49 * 3 - 13, day_ahead_prices: 2 * 49, installed_power: 8 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.filter((r) => r.path === '/public_power').length >= 3, 'reads generation in weekly windows');
    const [p] = await warehouse("SELECT count(DISTINCT time)::INT AS n, max(power_mw) AS top FROM raw.public_power WHERE production_type = 'Fossil gas'");
    assert.deepEqual({ ...p }, { n: hours + 24, top: 323 });
    const [c] = await warehouse("SELECT installed_gw FROM raw.installed_power WHERE production_type = 'Wind onshore' AND year = '2025'");
    assert.equal(c.installed_gw, 13);
    const [z] = await warehouse("SELECT unit, count(*)::INT AS n FROM raw.day_ahead_prices WHERE bidding_zone = 'FR' GROUP BY unit");
    assert.deepEqual({ ...z }, { unit: 'EUR / MWh', n: hours + 24 });
  },
});
