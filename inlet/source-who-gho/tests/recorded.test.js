'use strict';
// End to end against recorded Global Health Observatory answers
// (tests/recorded/who-ghoApi.js, sample data written by hand in the shape of
// the GHO OData API documentation, not captured from the real service):
// check, discover, a first sync of two indicators for three countries from
// 2010 on, the indicators and the countries into a DuckDB warehouse
// (following next links), then a new year and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createWhoGhoApi, ORIGIN } = require('./recorded/who-ghoApi');
const connector = require('../main');
const { ghoFilter } = require('../hooks');

const api = createWhoGhoApi();

runRecordedApiSuite({
  name: 'WHO Global Health Observatory',
  type: 'source-who-gho',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { indicators: 'WHOSIS_000001, ncd_bmi_30a', countries: 'mkd,ALB, SRB', from_year: 2010 },
  badConfig: { countries: 'North Macedonia' },
  badMessage: /three-letter codes/,
  streams: ['observations', 'indicators', 'countries'],
  first: { observations: 2 * 3 * 12 * 3, indicators: 2, countries: 4 },
  second: { observations: 2 * 3 * 13 * 3, indicators: 2, countries: 4 },
  after: async ({ n, warehouse, requests }) => {
    assert.equal(ghoFilter({}), null);
    assert.ok(requests.some((r) => r.path === '/api/NCD_BMI_30A' && r.query.get('$filter') === "(SpatialDim eq 'MKD' or SpatialDim eq 'ALB' or SpatialDim eq 'SRB') and TimeDim ge 2010" && r.query.get('$skip') === '100'), 'filters by country and year and follows next links');
    assert.equal(await n("SELECT count(*) AS n FROM raw.observations WHERE spatial_dim = 'KEN' OR time_dim < 2010"), 0);
    const [o] = await warehouse("SELECT numeric_value, value, parent_location FROM raw.observations WHERE indicator_code = 'WHOSIS_000001' AND spatial_dim = 'MKD' AND time_dim = 2020 AND dim1 = 'SEX_FMLE'");
    assert.deepEqual({ ...o }, { numeric_value: 76, value: '76.0', parent_location: 'Europe' });
  },
});
