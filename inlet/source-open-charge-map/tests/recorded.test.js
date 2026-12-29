'use strict';
// End to end against recorded Open Charge Map answers
// (tests/recorded/open-charge-mapApi.js, sample data written by hand in the
// shape of the Open Charge Map API v3 documentation, not captured from the
// real service): check, discover, a first sync of two countries' stations
// into a DuckDB warehouse (paging after the last ID), then a changed and a
// new station and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOpenChargeMapApi, ORIGIN, KEY } = require('./recorded/open-charge-mapApi');
const connector = require('../main');

const api = createOpenChargeMapApi(Date.now());

runRecordedApiSuite({
  name: 'Open Charge Map',
  type: 'source-open-charge-map',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: KEY, countries: 'mk, AL' },
  badConfig: { api_key: 'wrong', countries: 'MK' },
  badMessage: /refused the API key/,
  streams: ['charging_stations', 'connections', 'operators', 'connection_types', 'status_types'],
  first: { charging_stations: 1400, connections: 2801, operators: 2, connection_types: 2, status_types: 2 },
  second: { charging_stations: 4, connections: 9, operators: 2, connection_types: 2, status_types: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v3/poi' && r.query.get('greaterthanid') === '101000' && r.query.get('countrycode') === 'MK,AL'), 'reads the second page after the last ID');
    assert.equal(await n('SELECT count(*) AS n FROM raw.charging_stations'), 1401);
    const [s] = await warehouse('SELECT title, town, status_type_id, operator_id, power FROM (SELECT s.*, (SELECT max(power_kw) FROM raw.connections c WHERE c.station_id = s.id) AS power FROM raw.charging_stations s) WHERE id = 100005');
    assert.deepEqual({ ...s }, { title: 'Sample Charger 5', town: 'Skopje', status_type_id: 100n, operator_id: 3534n, power: 50 });
  },
});
