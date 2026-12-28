'use strict';
// End to end against recorded Fiscal Data answers
// (tests/recorded/fiscal-dataApi.js, sample data written by hand in the shape
// of the U.S. Treasury Fiscal Data API documentation, not captured from the
// real service): check, discover, a first sync of 100 days of debt figures,
// interest rates and exchange rates for two countries into a DuckDB warehouse
// (paging), then a new working day and a second sync that reads the last
// month again.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFiscalDataApi, ORIGIN, DAY } = require('./recorded/fiscal-dataApi');
const connector = require('../main');

const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
const api = createFiscalDataApi(today);
const start = new Date(today - 100 * DAY).toISOString().slice(0, 10);
const D = '/v2/accounting/od/debt_to_penny'; const R = '/v2/accounting/od/avg_interest_rates'; const X = '/v1/accounting/od/rates_of_exchange';
const back = (path) => new Date(Date.parse(`${api.maxDate(path, start)}T00:00:00Z`) - 31 * DAY).toISOString().slice(0, 10);
const from = { [D]: back(D), [R]: back(R), [X]: back(X) };
const fx = (path, f) => Math.round(api.count(path, f) / 2);

runRecordedApiSuite({
  name: 'Fiscal Data',
  type: 'source-fiscal-data',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { start_date: start, lookback_days: 31, countries: 'Canada, Euro Zone' },
  badConfig: { start_date: 'last year' },
  badMessage: /YYYY-MM-DD/,
  streams: ['debt_to_penny', 'avg_interest_rates', 'rates_of_exchange'],
  first: { debt_to_penny: api.count(D, start), avg_interest_rates: api.count(R, start), rates_of_exchange: fx(X, start) },
  second: { get debt_to_penny() { return api.count(D, from[D]); }, get avg_interest_rates() { return api.count(R, from[R]); }, get rates_of_exchange() { return fx(X, from[X]); } },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith(D) && r.query.get('filter') === `record_date:gte:${start}` && r.query.get('page[number]') === '1'), 'filters debt figures by the start date');
    assert.ok(requests.some((r) => r.path.endsWith(X) && r.query.get('filter') === `record_date:gte:${start},country:in:(Canada,Euro Zone)`), 'filters exchange rates by country');
    assert.equal(await n("SELECT count(*) AS n FROM raw.rates_of_exchange WHERE country NOT IN ('Canada', 'Euro Zone')"), 0);
    const [r] = await warehouse("SELECT avg_interest_rate_amt, record_calendar_year FROM raw.avg_interest_rates WHERE security_desc = 'Treasury Notes' LIMIT 1");
    assert.equal(r.avg_interest_rate_amt, 3.75);
    assert.ok(r.record_calendar_year > 2000n, 'the year is a whole number');
  },
});
