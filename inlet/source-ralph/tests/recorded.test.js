'use strict';
// End to end against recorded Ralph answers (tests/recorded/ralphApi.js,
// sample data written by hand in the shape of Ralph's API documentation, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one busy answer on the way), then a changed
// and a new asset and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRalphApi, ORIGIN } = require('./recorded/ralphApi');
const connector = require('../main');

const api = createRalphApi();

runRecordedApiSuite({
  name: 'Ralph',
  type: 'source-ralph',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ' https://ralph.example.com/api/ ', api_token: ` ${api.token} ` },
  badConfig: { url: 'https://ralph.example.com', api_token: 'wrong' },
  badMessage: /Ralph refused the API token/,
  streams: ['data_center_assets', 'back_office_assets', 'licences', 'data_centers', 'users'],
  first: { data_center_assets: 3, back_office_assets: 1, licences: 1, data_centers: 1, users: 2 },
  // Every stream is read whole again.
  second: { data_center_assets: 3, back_office_assets: 2, licences: 1, data_centers: 1, users: 2 },
  after: async ({ warehouse }) => {
    const [a] = await warehouse('SELECT hostname, status, rack, data_center, manufacturer FROM raw.data_center_assets WHERE id = 103');
    assert.deepEqual(a, { hostname: 'pay-db-3', status: 'in use', rack: 'R-12', data_center: 'DC Warsaw', manufacturer: 'Dell' });
    const [b] = await warehouse('SELECT "user", warehouse FROM raw.back_office_assets WHERE id = 202');
    assert.deepEqual(b, { user: 'it.admin', warehouse: 'HQ storeroom' });
  },
});
