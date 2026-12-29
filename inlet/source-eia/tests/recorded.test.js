'use strict';
// End to end against recorded EIA answers (tests/recorded/eiaApi.js, sample
// data written by hand in the shape of the EIA API v2 documentation, not
// captured from the real service): check (and a refused key), discover, a
// first sync into a DuckDB warehouse (with one rate limit answer on the way),
// then a new month and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createEiaApi, ORIGIN, KEY } = require('./recorded/eiaApi');
const connector = require('../main');

const api = createEiaApi();

runRecordedApiSuite({
  name: 'EIA',
  type: 'source-eia',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: KEY, route: 'electricity/retail-sales', data_columns: 'price, sales', frequency: 'monthly', start_period: '2025-01' },
  badConfig: { api_key: 'wrong', route: 'electricity/retail-sales' },
  badMessage: /refused the API key/,
  streams: ['series_data', 'facets', 'frequencies', 'data_columns', 'datasets'],
  first: { series_data: 198, facets: 2, frequencies: 2, data_columns: 4, datasets: 3 },
  second: { series_data: 207, facets: 2, frequencies: 2, data_columns: 4, datasets: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/data') && r.query.getAll('data[]').join(',') === 'price,sales'), 'asks for the data columns');
    assert.equal(await n('SELECT count(DISTINCT period) AS n FROM raw.series_data'), 23);
    const [r] = await warehouse("SELECT value, (values->>'sales') AS sales, (units->>'price') AS unit, (facets->>'stateid') AS state FROM raw.series_data WHERE period = '2025-01' AND (facets->>'stateid') = 'TX' AND (facets->>'sectorid') = 'COM'");
    assert.deepEqual({ ...r }, { value: 12.2, sales: '1012', unit: 'cents per kilowatt-hour', state: 'TX' });
  },
});
