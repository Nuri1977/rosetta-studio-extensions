'use strict';
// End to end against recorded Elexon Insights answers
// (tests/recorded/elexonApi.js, sample data written by hand in the shape of
// the Elexon Insights Solution (BMRS) API documentation, not captured from
// the real service): check, discover, a first sync of ten settlement days of
// generation by fuel, system prices (a day a request) and demand into a
// DuckDB warehouse, then a new day and a second sync that reads the last two
// days again.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createElexonApi, ORIGIN } = require('./recorded/elexonApi');
const connector = require('../main');

const DAY = 86400000;
const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createElexonApi(today);
const start = new Date(today - 11 * DAY).toISOString().slice(0, 10); // days -11 to -2: ten days

runRecordedApiSuite({
  name: 'Elexon Insights',
  type: 'source-elexon',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { start_date: start, lookback_days: 2 },
  badConfig: { start_date: '1 Dec 2026' },
  badMessage: /YYYY-MM-DD/,
  streams: ['generation_by_fuel', 'system_prices', 'demand_outturn'],
  first: { generation_by_fuel: 10 * 48 * 5, system_prices: 10 * 48, demand_outturn: 10 * 48 },
  second: { generation_by_fuel: 4 * 48 * 5, system_prices: 4 * 48, demand_outturn: 4 * 48 }, // from the day of two days before the last half hour: three days again and the new one
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === `/bmrs/api/v1/balancing/settlement/system-prices/${start}`), 'asks for system prices a day at a time');
    assert.ok(requests.some((r) => r.path.endsWith('/datasets/FUELHH') && r.query.get('settlementDateFrom') === start), 'asks for generation by settlement day');
    assert.equal(await n('SELECT count(*) AS n FROM raw.demand_outturn'), 11 * 48);
    const [g] = await warehouse(`SELECT generation_mw FROM raw.generation_by_fuel WHERE fuel_type = 'WIND' AND settlement_date = '${start}' AND settlement_period = 3`);
    assert.equal(g.generation_mw, 2003);
    const [p] = await warehouse(`SELECT system_buy_price, net_imbalance_volume, price_derivation_code FROM raw.system_prices WHERE settlement_date = '${start}' AND settlement_period = 10`);
    assert.deepEqual({ ...p }, { system_buy_price: 90, net_imbalance_volume: -120.5, price_derivation_code: 'N' });
  },
});
