'use strict';
// End to end against recorded Open Exchange Rates answers
// (tests/recorded/open-exchange-ratesApi.js, sample data written by hand in the
// shape of the Open Exchange Rates API documentation, not captured from a real
// account): check, discover, a first sync of every stream into a DuckDB
// warehouse (with one rate limit answer on the way), then a day's rates
// become available and a second, incremental sync. The days are built around
// today, so the windows are the same whenever the test runs.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOpenExchangeRatesApi, ORIGIN } = require('./recorded/open-exchange-ratesApi');
const connector = require('../main');

const DAY = 86400000;
const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createOpenExchangeRatesApi(today);

runRecordedApiSuite({
  name: 'Open Exchange Rates',
  type: 'source-open-exchange-rates',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { app_id: ` ${api.key} `, symbols: 'eur, gbp,jpy', start_date: new Date(today - 3 * DAY).toISOString().slice(0, 10) },
  badConfig: { app_id: 'wrong' },
  badMessage: /Open Exchange Rates refused the App ID \(Invalid App ID provided/,
  streams: ['latest_rates', 'historical_rates', 'currencies', 'usage'],
  first: { latest_rates: 3, historical_rates: 9, currencies: 6, usage: 1 },
  second: { latest_rates: 3, historical_rates: 3, currencies: 6, usage: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.every((r) => !r.path.includes(new Date(today).toISOString().slice(0, 10))), 'never asks for today\'s historical rates');
    assert.ok(requests.some((r) => r.path === '/api/latest.json' && r.query.get('symbols') === 'EUR,GBP,JPY'), 'sends the currencies in upper case');
    assert.equal(await n('SELECT count(*) AS n FROM raw.historical_rates'), 9);
    const [u] = await warehouse('SELECT plan_name, requests_remaining FROM raw.usage');
    assert.deepEqual({ ...u }, { plan_name: 'Developer', requests_remaining: 8766n });
    const [c] = await warehouse("SELECT name FROM raw.currencies WHERE code = 'MKD'");
    assert.equal(c.name, 'Macedonian Denar');
  },
});
