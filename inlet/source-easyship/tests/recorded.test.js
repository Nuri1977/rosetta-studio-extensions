'use strict';
// End to end against recorded Easyship answers (tests/recorded/easyshipApi.js,
// sample data written by hand in the shape of Easyship's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// shipment and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createEasyshipApi, ORIGIN } = require('./recorded/easyshipApi');
const connector = require('../main');

const api = createEasyshipApi();

runRecordedApiSuite({
  name: 'Easyship',
  type: 'source-easyship',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.key} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Easyship refused the access token \(The access token is invalid\)/,
  streams: ['shipments', 'addresses', 'products'],
  first: { shipments: 210, addresses: 1, products: 1 },
  // No incremental reads: every stream is read whole again, with the new shipment.
  second: { shipments: 211, addresses: 1, products: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/2024-09/shipments' && r.query.get('page') === '3'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.shipments WHERE shipment_state = 'cancelled'"), 1);
    const [s] = await warehouse("SELECT courier_name AS c, total_charge AS t, delivery_state AS d, json_extract_string(trackings, '$[0].tracking_number') AS tn FROM raw.shipments WHERE easyship_shipment_id = 'ESUS0000001'");
    assert.deepEqual({ ...s }, { c: 'UPS Ground', t: 12.34, d: 'delivered', tn: '1Z1' });
    const [a] = await warehouse("SELECT city, json_extract(default_for, '$.sender')::BOOLEAN AS s FROM raw.addresses WHERE id = 'adr-1'");
    assert.deepEqual({ ...a }, { city: 'Austin', s: true });
  },
});
