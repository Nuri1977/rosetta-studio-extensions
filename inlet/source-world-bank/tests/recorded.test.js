'use strict';
// End to end against recorded World Bank answers (tests/recorded/world-bankApi.js,
// sample data written by hand in the shape of the World Bank Indicators API v2
// documentation, not captured from the real service): check, discover, a
// first sync of every stream into a DuckDB warehouse (with one rate limit
// answer on the way), then a new year of data and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createWorldBankApi, ORIGIN } = require('./recorded/world-bankApi');
const connector = require('../main');

const api = createWorldBankApi();

runRecordedApiSuite({
  name: 'World Bank',
  type: 'source-world-bank',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { indicators: 'SP.POP.TOTL, NY.GDP.MKTP.CD', countries: 'MK, de', start_year: 2015 },
  badConfig: { indicators: 'NO.SUCH' },
  badMessage: /The World Bank has no indicator NO.SUCH \(The indicator was not found/,
  streams: ['indicator_values', 'indicators', 'countries', 'regions', 'income_levels', 'sources'],
  first: { indicator_values: 40, indicators: 2, countries: 1300, regions: 2, income_levels: 4, sources: 1 },
  second: { indicator_values: 44, indicators: 2, countries: 1300, regions: 2, income_levels: 4, sources: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/country/mk;de/indicator/SP.POP.TOTL'), 'joins countries with ;');
    assert.ok(requests.some((r) => r.path === '/v2/country' && r.query.get('page') === '2'), 'pages through countries');
    const [v] = await warehouse("SELECT value, year, country_iso3 FROM raw.indicator_values WHERE indicator_id = 'SP.POP.TOTL' AND country_id = 'DE' AND date = '2020'");
    assert.deepEqual({ ...v }, { value: 3020, year: 2020n, country_iso3: 'DEX' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.indicator_values WHERE value IS NULL'), 4);
    assert.equal(await n('SELECT count(*) AS n FROM raw.countries WHERE longitude IS NULL'), 434);
  },
});
