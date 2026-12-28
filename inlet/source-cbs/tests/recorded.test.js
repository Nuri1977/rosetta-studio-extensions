'use strict';
// End to end against recorded CBS StatLine answers (tests/recorded/cbsApi.js,
// sample data written by hand in the shape of the CBS OData v3 API
// documentation, not captured from the real service): check, discover, a
// first sync of the English part of the catalog, the data properties of two
// tables and their 11,160 rows, one table read in two pages through
// odata.nextLink, into a DuckDB warehouse, then a month more and a second
// sync that reads the tables again.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCbsApi, ORIGIN } = require('./recorded/cbsApi');
const connector = require('../main');

const api = createCbsApi();

runRecordedApiSuite({
  name: 'CBS Statistics Netherlands',
  type: 'source-cbs',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { tables: '83625ned, 82235ENG', language: 'en' },
  badConfig: { tables: 'NOPE' },
  badMessage: /Resource not found/,
  streams: ['tables', 'data_properties', 'observations'],
  first: { tables: 2, data_properties: 6, observations: 310 * 36 },
  second: { tables: 2, data_properties: 6, observations: 310 * 37 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/83625NED/TypedDataSet') && r.query.get('$skip') === '10000'), 'follows odata.nextLink');
    const [o] = await warehouse("SELECT count(*)::INT AS n, max(period) AS p FROM raw.observations WHERE table_id = '83625NED'");
    assert.deepEqual({ ...o }, { n: 300 * 37, p: '2027MM01' });
    const [v] = await warehouse("SELECT \"values\"->>'$.RegioS' AS r FROM raw.observations WHERE table_id = '82235ENG' AND id = 1");
    assert.equal(v.r, 'GM0000');
    const [p] = await warehouse("SELECT type, unit FROM raw.data_properties WHERE key = 'PrijsindexVerkoopprijzen_1' AND table_id = '82235ENG'");
    assert.deepEqual({ ...p }, { type: 'Double', unit: '2015=100' });
  },
});
