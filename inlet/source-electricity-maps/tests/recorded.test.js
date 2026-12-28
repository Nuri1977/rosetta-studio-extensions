'use strict';
// End to end against recorded Electricity Maps answers
// (tests/recorded/electricity-mapsApi.js, sample data written by hand in the
// shape of the Electricity Maps API v3 documentation, not captured from the
// real service): check, discover, a first sync of the zones and the last 24
// hours of carbon intensity and power breakdown of two zones into a DuckDB
// warehouse, then five hours more and a second sync that keeps only the
// hours from the last saved one on.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createElectricityMapsApi, ORIGIN } = require('./recorded/electricity-mapsApi');
const connector = require('../main');

const H = 3600000;
const hour = Math.floor(Date.now() / H) * H - 10 * H;
const api = createElectricityMapsApi(hour);

runRecordedApiSuite({
  name: 'Electricity Maps',
  type: 'source-electricity-maps',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: api.TOKEN, zones: 'de, FR' },
  badConfig: { api_token: 'wrong', zones: 'DE' },
  badMessage: /Invalid authentication token/,
  streams: ['zones', 'carbon_intensity', 'power_breakdown'],
  first: { zones: 3, carbon_intensity: 48, power_breakdown: 48 },
  second: { zones: 3, carbon_intensity: 12, power_breakdown: 12 },
  after: async ({ warehouse }) => {
    const [c] = await warehouse("SELECT count(*)::INT AS n, count(*) FILTER (WHERE is_estimated)::INT AS e FROM raw.carbon_intensity WHERE zone = 'DE'");
    assert.deepEqual({ ...c }, { n: 29, e: 5 });
    const [p] = await warehouse("SELECT power_import_breakdown->>'$.AT' AS at, renewable_percentage FROM raw.power_breakdown WHERE zone = 'FR' LIMIT 1");
    assert.deepEqual({ ...p }, { at: '100', renewable_percentage: 45 });
    const [z] = await warehouse("SELECT zone_name, country_name FROM raw.zones WHERE zone = 'US-CAL-CISO'");
    assert.deepEqual({ ...z }, { zone_name: 'CAISO', country_name: 'USA' });
  },
});
