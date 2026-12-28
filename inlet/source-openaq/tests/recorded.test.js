'use strict';
// End to end against recorded OpenAQ answers (tests/recorded/openaqApi.js,
// sample data written by hand in the shape of the OpenAQ API v3
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new hour on every sensor and a second, incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOpenaqApi, ORIGIN } = require('./recorded/openaqApi');
const connector = require('../main');

const api = createOpenaqApi();

runRecordedApiSuite({
  name: 'OpenAQ',
  type: 'source-openaq',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, location_ids: '2178, 8118', start_date: '2025-11-01' },
  badConfig: { api_key: 'wrong', location_ids: '2178' },
  badMessage: /OpenAQ refused the API key \(Unauthorized/,
  streams: ['locations', 'sensors', 'measurements', 'parameters'],
  first: { locations: 2, sensors: 3, measurements: 3600, parameters: 2 },
  second: { locations: 2, sensors: 3, measurements: 78, parameters: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v3/sensors/21782/measurements' && r.query.get('page') === '2'), 'pages through measurements');
    assert.equal(await n('SELECT count(*) AS n FROM raw.measurements WHERE location_id = 2178'), 2402);
    const [s] = await warehouse('SELECT location_id, parameter_name, latest_value FROM raw.sensors WHERE id = 81181');
    assert.deepEqual({ ...s }, { location_id: 8118n, parameter_name: 'o3', latest_value: 12.5 });
  },
});
