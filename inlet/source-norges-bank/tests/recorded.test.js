'use strict';
// End to end against recorded Norges Bank answers
// (tests/recorded/norges-bankApi.js, sample data written by hand in the shape
// of the Norges Bank SDMX API documentation, not captured from the real
// service): check, discover, a first sync of the dataflows, 120 days of
// banking-day exchange rates of three currencies and two interest rate
// series from SDMX-JSON into a DuckDB warehouse, then a week more and a
// second sync that starts at the last saved day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNorgesBankApi, ORIGIN } = require('./recorded/norges-bankApi');
const connector = require('../main');

const D = 86400000;
const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`) - 8 * D;
const api = createNorgesBankApi(today);
const start = today - 119 * D;
const count = (a, b) => { let n = 0; for (let t = a; t <= b; t += D) if (api.banking(t)) n += 1; return n; };
let lastDay = today; while (!api.banking(lastDay)) lastDay -= D;

runRecordedApiSuite({
  name: 'Norges Bank',
  type: 'source-norges-bank',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { currencies: 'usd, EUR,SEK', interest_rates: 'KPRA.SD.R,nowa.on.r', start_date: new Date(start).toISOString().slice(0, 10) },
  badConfig: { currencies: 'XXX' },
  badMessage: /No Results Found/,
  streams: ['dataflows', 'exchange_rates', 'interest_rates'],
  first: { dataflows: 3, exchange_rates: 3 * count(start, today), interest_rates: 2 * count(start, today) },
  second: { dataflows: 3, exchange_rates: 3 * count(lastDay, today + 7 * D), interest_rates: 2 * count(lastDay, today + 7 * D) },
  after: async ({ warehouse }) => {
    const [e] = await warehouse("SELECT count(*)::INT AS n, any_value(series_key) AS k, any_value(unit_mult)::INT AS u FROM raw.exchange_rates WHERE base_currency = 'SEK'");
    assert.deepEqual({ ...e }, { n: count(start, today + 7 * D), k: 'B.SEK.NOK.SP', u: 2 });
    const [r] = await warehouse("SELECT quote_currency FROM raw.exchange_rates WHERE base_currency = 'USD' LIMIT 1");
    assert.equal(r.quote_currency, 'NOK');
    const [i] = await warehouse("SELECT count(DISTINCT instrument)::INT AS n, min(tenor) AS t FROM raw.interest_rates");
    assert.deepEqual({ ...i }, { n: 2, t: 'ON' });
  },
});
