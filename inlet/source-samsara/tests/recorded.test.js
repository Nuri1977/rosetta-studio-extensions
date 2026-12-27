'use strict';
// End to end against recorded Samsara answers (tests/recorded/samsaraApi.js,
// sample data written by hand in the shape of Samsara's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// vehicle and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSamsaraApi, ORIGIN } = require('./recorded/samsaraApi');
const connector = require('../main');

const api = createSamsaraApi();

runRecordedApiSuite({
  name: 'Samsara',
  type: 'source-samsara',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.key} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Samsara refused the API token \(Unauthorized\)/,
  streams: ['vehicles', 'drivers', 'addresses', 'tags'],
  first: { vehicles: 520, drivers: 2, addresses: 1, tags: 1 },
  // No incremental reads: every stream is read whole again, with the new vehicle.
  second: { vehicles: 521, drivers: 2, addresses: 1, tags: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/fleet/vehicles' && r.query.get('after') === 'c512'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.drivers WHERE driver_activation_status = 'deactivated' AND eld_exempt"), 1);
    const [v] = await warehouse("SELECT gateway_model AS g, static_assigned_driver_id AS d, json_extract_string(tags, '$[0].name') AS t, year FROM raw.vehicles WHERE id = '212014918001'");
    assert.deepEqual({ ...v }, { g: 'VG54NA', d: '88001', t: 'East', year: '2022' });
    const [a] = await warehouse("SELECT latitude, json_extract(geofence, '$.circle.radiusMeters')::INT AS r FROM raw.addresses WHERE id = '4422'");
    assert.deepEqual({ ...a }, { latitude: 37.765, r: 25 });
    const [t] = await warehouse("SELECT parent_tag_id AS p, parent_tag_name AS pn FROM raw.tags WHERE id = '3914'");
    assert.deepEqual({ ...t }, { p: '3900', pn: 'Regions' });
  },
});
