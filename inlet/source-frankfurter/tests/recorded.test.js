'use strict';
// End to end against recorded Frankfurter answers
// (tests/recorded/frankfurterApi.js, sample data written by hand in the shape
// of the Frankfurter API documentation, not captured from the real service):
// check, discover, a first sync of daily US dollar rates for three currencies
// into a DuckDB warehouse, then a new day of rates and a second sync that
// reads the last days again.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFrankfurterApi, ORIGIN, DAY } = require('./recorded/frankfurterApi');
const connector = require('../main');

const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createFrankfurterApi(today);
const start = new Date(today - 20 * DAY).toISOString().slice(0, 10);
const days = api.count(start);
const again = api.count(new Date(Date.parse(`${api.lastDay()}T00:00:00Z`) - 3 * DAY).toISOString().slice(0, 10)) + 1;

runRecordedApiSuite({
  name: 'Frankfurter',
  type: 'source-frankfurter',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base: 'usd', symbols: 'EUR, GBP,JPY', start_date: start, lookback_days: 3 },
  badConfig: { base: 'dollars' },
  badMessage: /three-letter code/,
  streams: ['daily_rates', 'latest_rates', 'currencies'],
  first: { daily_rates: days * 3, latest_rates: 3, currencies: 5 },
  second: { daily_rates: again * 3, latest_rates: 3, currencies: 5 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => /^\/v1\/\d{4}-\d\d-\d\d\.\.\d{4}-\d\d-\d\d$/.test(r.path) && r.query.get('base') === 'USD' && r.query.get('symbols') === 'EUR,GBP,JPY'), 'asks for a range of days in US dollars');
    assert.equal(await n('SELECT count(*) AS n FROM raw.daily_rates'), (days + 1) * 3);
    assert.equal(await n(`SELECT count(*) AS n FROM raw.daily_rates WHERE date < DATE '${start}'`), 0);
    const [c] = await warehouse("SELECT name FROM raw.currencies WHERE code = 'MKD'");
    assert.equal(c.name, 'Macedonian Denar');
    const [l] = await warehouse("SELECT base, rate > 1 AS up FROM raw.latest_rates WHERE currency = 'GBP'");
    assert.deepEqual({ ...l }, { base: 'USD', up: true });
  },
});
