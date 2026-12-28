'use strict';
// End to end against recorded Census Data API answers (tests/recorded/censusApi.js,
// sample data written by hand in the shape of the Census Data API
// documentation, not captured from the real service): check, discover, a
// first sync of two variables for every state in two years, the variables'
// labels and the year's datasets into a DuckDB warehouse, then a second
// sync, and a run for the counties within one state.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCensusApi, ORIGIN } = require('./recorded/censusApi');
const connector = require('../main');
const hooks = require('../hooks');

const api = createCensusApi();

runRecordedApiSuite({
  name: 'US Census Bureau',
  type: 'source-census',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { dataset: 'ACS/acs5', years: '2022, 2023', variables: 'b01001_001e,B19013_001E', for_geography: 'state:*', api_key: 'good' },
  badConfig: { dataset: 'acs/acs5', years: '2023', variables: 'NOPE_001E', for_geography: 'state:*' },
  badMessage: /no NOPE_001E in 2023 acs\/acs5: error: unknown variable/,
  streams: ['estimates', 'variables', 'datasets'],
  first: { estimates: 12, variables: 4, datasets: 4 },
  second: { estimates: 12, variables: 4, datasets: 4 },
  after: async ({ warehouse }) => {
    const [e] = await warehouse("SELECT name, value, value_text, geography->>'state' AS st FROM raw.estimates WHERE year = 2023 AND geo_id = 'state:36' AND variable = 'B19013_001E'");
    assert.deepEqual({ ...e }, { name: 'New York', value: null, value_text: '-666666666', st: '36' });
    const [v] = await warehouse("SELECT concept, predicate_type, \"group\" FROM raw.variables WHERE year = 2022 AND name = 'B01001_001E'");
    assert.deepEqual({ ...v }, { concept: 'Sex by Age', predicate_type: 'int', group: 'B01001' });
    const [d] = await warehouse("SELECT title, api_url, is_aggregate FROM raw.datasets WHERE year = 2023 AND dataset = 'acs/acs5'");
    assert.deepEqual({ ...d }, { title: '2023 American Community Survey: 5-Year Estimates', api_url: 'http://api.census.gov/data/2023/acs/acs5', is_aggregate: true });
  },
});

require('node:test')('counties within a state come with both parts in geo_id', () => {
  const rows = hooks.censusRows([['NAME', 'B01001_001E', 'state', 'county'], ['Los Angeles County, California', '9663345', '06', '037']], { vars: { variables: ['B01001_001E'], dataset: 'acs/acs5' }, slice: { value: '2023' } });
  assert.deepEqual(rows, [{ year: 2023, dataset: 'acs/acs5', geo_id: 'state:06/county:037', geography: { state: '06', county: '037' }, name: 'Los Angeles County, California', variable: 'B01001_001E', value: 9663345, value_text: '9663345' }]);
});
