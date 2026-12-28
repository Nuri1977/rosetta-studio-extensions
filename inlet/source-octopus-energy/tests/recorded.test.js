'use strict';
// End to end against recorded Octopus Energy answers
// (tests/recorded/octopus-energyApi.js, sample data written by hand in the
// shape of the Octopus Energy REST API documentation, not captured from the
// real service): check, discover, a first sync of products, three days of
// Agile unit rates and standing charges and half-hourly consumption into a
// DuckDB warehouse (following next links), then a new day and a second sync
// that reads the last day again.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOctopusApi, ORIGIN, KEY } = require('./recorded/octopus-energyApi');
const connector = require('../main');

const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createOctopusApi(today);
const start = new Date(today - 3 * 86400000).toISOString().slice(0, 10);

runRecordedApiSuite({
  name: 'Octopus Energy',
  type: 'source-octopus-energy',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { tariff_code: 'e-1r-agile-24-10-01-c', api_key: KEY, meter_point: '1900000000001', meter_serial: '21L1234567', start_date: start, lookback_days: 1 },
  badConfig: { tariff_code: 'Agile' },
  badMessage: /looks like E-1R-AGILE/,
  streams: ['products', 'unit_rates', 'standing_charges', 'consumption'],
  first: { products: 130, unit_rates: 144, standing_charges: 6, consumption: 144 },
  second: { products: 130, unit_rates: 97, standing_charges: 6, consumption: 97 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/products/' && r.query.get('page') === '2'), 'follows the next link');
    assert.ok(requests.some((r) => r.path.endsWith('/consumption/') && r.query.get('order_by') === 'period' && r.query.get('period_from').startsWith(start)), 'asks for consumption from the start date');
    assert.equal(await n('SELECT count(*) AS n FROM raw.unit_rates'), 192);
    assert.equal(await n('SELECT count(*) AS n FROM raw.consumption'), 192);
    const [r] = await warehouse("SELECT payment_method, tariff_code FROM raw.unit_rates LIMIT 1");
    assert.deepEqual({ ...r }, { payment_method: 'ANY', tariff_code: 'E-1R-AGILE-24-10-01-C' });
    assert.equal(await n("SELECT count(DISTINCT payment_method) AS n FROM raw.standing_charges"), 2);
  },
});
