'use strict';
// End to end against recorded ShipEngine answers (tests/recorded/shipengineApi.js,
// sample data written by hand in the shape of ShipEngine's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// shipment and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createShipEngineApi, ORIGIN } = require('./recorded/shipengineApi');
const connector = require('../main');

const api = createShipEngineApi();

runRecordedApiSuite({
  name: 'ShipEngine',
  type: 'source-shipengine',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /ShipEngine refused the API key \(The API key is invalid\.\)/,
  streams: ['shipments', 'labels', 'carriers', 'warehouses'],
  first: { shipments: 230, labels: 3, carriers: 1, warehouses: 1 },
  // Shipments changed from an hour before the last one read (the last one
  // again, and the new one); the last label again; carriers and warehouses whole.
  second: { shipments: 2, labels: 1, carriers: 1, warehouses: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/shipments' && r.query.get('page') === '3'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.shipments'), 231);
    const [s] = await warehouse("SELECT status AS s, ship_to_city AS c, json_extract_string(tags, '$[0].name') AS t FROM raw.shipments WHERE id = 'se-1000'");
    assert.deepEqual({ ...s }, { s: 'pending', c: 'Austin', t: 'gift' });
    const [l] = await warehouse("SELECT cost AS c, voided AS v FROM raw.labels WHERE id = 'se-l-2'");
    assert.deepEqual({ ...l }, { c: 9.5, v: true });
  },
});
